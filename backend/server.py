import ipaddress
import logging
import os
import time
from pathlib import Path
from urllib.parse import urlsplit
from typing import Literal

import jwt
import uvicorn
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr
from pymongo import MongoClient
from pymongo.errors import PyMongoError


load_dotenv(Path(__file__).with_name(".env"))

logger = logging.getLogger(__name__)

JWT_SECRET = os.getenv("JWT_SECRET", "").strip()
if len(JWT_SECRET) < 32:
    raise RuntimeError("JWT_SECRET must be set to a value with at least 32 characters.")


def get_local_cors_origins() -> list[str]:
    configured_origins = os.getenv("CORS_ORIGINS", "")
    origins = [origin.strip().rstrip("/") for origin in configured_origins.split(",") if origin.strip()]
    if not origins or "*" in origins:
        raise RuntimeError("CORS_ORIGINS must contain explicit local origins; '*' is not allowed.")

    for origin in origins:
        try:
            parsed = urlsplit(origin)
            hostname = parsed.hostname
            port = parsed.port
        except ValueError as error:
            raise RuntimeError(f"Invalid CORS origin: {origin}") from error

        if not hostname or parsed.scheme not in {"http", "https"} or parsed.path or parsed.query or parsed.fragment:
            raise RuntimeError(f"Invalid CORS origin: {origin}")

        try:
            address = ipaddress.ip_address(hostname)
            is_local = address.is_loopback or address.is_private
        except ValueError:
            is_local = hostname.lower() == "localhost" or hostname.lower().endswith(".localhost")

        if not is_local or port is None:
            raise RuntimeError(f"CORS origin must be an explicit local origin with a port: {origin}")

    return origins


client = MongoClient(
    os.getenv("MONGO_URL", "mongodb://localhost:27017"),
    serverSelectionTimeoutMS=2000,
)
db = client[os.getenv("DB_NAME", "users_db")]
users_collection = db["users"]
password_context = CryptContext(schemes=["argon2"], deprecated="auto")
bearer_scheme = HTTPBearer(auto_error=False)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_local_cors_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/")
def root():
    return {"message": "Backend ok"}


@app.get("/health")
def health():
    try:
        client.admin.command("ping")
    except PyMongoError:
        logger.warning("MongoDB health check failed.", exc_info=True)
        return JSONResponse(
            status_code=503,
            content={"status": "error", "mongodb": "unavailable"},
        )
    return {"status": "ok", "mongodb": "ok"}


class RegisterModel(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: str
    preferred_gender: Literal["male", "female"]


class LoginModel(BaseModel):
    email: EmailStr
    password: str


def create_token(email: str) -> str:
    payload = {"sub": email, "exp": int(time.time()) + 3600}
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def get_user_data(user: dict) -> dict:
    return {
        "email": user["email"],
        "username": user["username"],
        "full_name": user["full_name"],
        "preferred_gender": user["preferred_gender"],
    }


@app.post("/api/auth/register")
async def register(data: RegisterModel):
    if users_collection.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    if users_collection.find_one({"username": data.username}):
        raise HTTPException(status_code=400, detail="Username already taken")

    users_collection.insert_one(
        {
            "email": data.email,
            "username": data.username,
            "password": password_context.hash(data.password),
            "full_name": data.full_name,
            "preferred_gender": data.preferred_gender,
            "created_at": time.time(),
        }
    )

    return {
        "access_token": create_token(data.email),
        "token_type": "bearer",
        "user": get_user_data(data.model_dump()),
    }


@app.post("/api/auth/login")
async def login(data: LoginModel):
    user = users_collection.find_one({"email": data.email})
    if not user or not password_context.verify(data.password, user.get("password", "")):
        raise HTTPException(status_code=400, detail="Invalid credentials")

    return {
        "access_token": create_token(user["email"]),
        "token_type": "bearer",
        "user": get_user_data(user),
    }


@app.get("/api/auth/me")
async def me(credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme)):
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail="Bearer token required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError as error:
        raise HTTPException(status_code=401, detail="Token expired") from error
    except jwt.InvalidTokenError as error:
        raise HTTPException(status_code=401, detail="Invalid token") from error

    email = payload.get("sub")
    if not isinstance(email, str):
        raise HTTPException(status_code=401, detail="Invalid token")

    user = users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid token")
    return get_user_data(user)


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
