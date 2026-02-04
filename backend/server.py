# server.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, EmailStr
from typing import Literal
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import hashlib
import jwt
import time
from pymongo import MongoClient

# Secret Key für JWT (bitte sicher ersetzen)
SECRET_KEY = "mein_test_secret_key_123"

# MongoDB Verbindung (lokal)
client = MongoClient("mongodb://localhost:27017")
db = client['test_database']  # Name deiner Datenbank
users_collection = db['users']  # Collection für User

app = FastAPI()

# CORS für React Native erlauben
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # für alle Geräte oder IP deines Handys
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.on_event("startup")
def _print_routes():
    print("ROUTES:", [r.path for r in app.router.routes])

@app.get("/")
def root():
    return {"message": "Backend ok"}

@app.get("/health")
def health():
    return {"status": "ok"}
# Models
class RegisterModel(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: str
    preferred_gender: Literal['male', 'female']

class LoginModel(BaseModel):
    email: EmailStr
    password: str

# Hilfsfunktionen
def create_token(email: str):
    payload = {"sub": email, "exp": time.time() + 3600}  # 1 Stunde gültig
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def get_user_data(user):
    return {
        "email": user["email"],
        "username": user["username"],
        "full_name": user["full_name"],
        "preferred_gender": user["preferred_gender"],
    }

# Registrierung
@app.post("/api/auth/register")
async def register(data: RegisterModel):
    if users_collection.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    if users_collection.find_one({"username": data.username}):
        raise HTTPException(status_code=400, detail="Username already taken")

    hashed_password = hashlib.sha256(data.password.encode()).hexdigest()

    users_collection.insert_one({
        "email": data.email,
        "username": data.username,
        "password": hashed_password,
        "full_name": data.full_name,
        "preferred_gender": data.preferred_gender,
        "created_at": time.time(),
    })

    token = create_token(data.email)
    user_data = get_user_data(data.dict())
    return {"access_token": token, "token_type": "bearer", "user": user_data}

# Login
@app.post("/api/auth/login")
async def login(data: LoginModel):
    user = users_collection.find_one({"email": data.email})
    if not user:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    hashed_password = hashlib.sha256(data.password.encode()).hexdigest()
    if hashed_password != user["password"]:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    token = create_token(user["email"])
    user_data = get_user_data(user)
    return {"access_token": token, "token_type": "bearer", "user": user_data}

# Optional: Aktuellen User abfragen
@app.get("/api/auth/me")
async def me(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        email = payload.get("sub")
        user = users_collection.find_one({"email": email})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return get_user_data(user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
