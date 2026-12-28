import ipaddress
import logging
import os
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit
from typing import Any, Literal

import jwt
import uvicorn
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from passlib.context import CryptContext
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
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
designs_collection = db["designs"]
orders_collection = db["orders"]
password_context = CryptContext(schemes=["argon2"], deprecated="auto")
bearer_scheme = HTTPBearer(auto_error=False)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_local_cors_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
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


class DesignCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str = ""
    category: str = Field(min_length=1, max_length=100)
    fabric: str = Field(min_length=1, max_length=100)
    primary_color: str = "#FF6B6B"
    secondary_color: str = "#4ECDC4"
    measurements: dict[str, float] = Field(default_factory=dict)
    visibility: Literal["private", "public"] = "private"


class DesignUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    category: str | None = Field(default=None, min_length=1, max_length=100)
    fabric: str | None = Field(default=None, min_length=1, max_length=100)
    primary_color: str | None = None
    secondary_color: str | None = None
    measurements: dict[str, float] | None = None
    visibility: Literal["private", "public"] | None = None

    @field_validator("*", mode="before")
    @classmethod
    def reject_null_values(cls, value: Any) -> Any:
        if value is None:
            raise ValueError("Design fields cannot be null")
        return value


class DesignResponse(BaseModel):
    id: str
    owner_id: str
    name: str
    description: str
    category: str
    fabric: str
    primary_color: str
    secondary_color: str
    measurements: dict[str, float]
    visibility: Literal["private", "public"]
    version: int
    created_at: datetime
    updated_at: datetime


class MarketplaceDesignResponse(BaseModel):
    id: str
    name: str
    description: str
    category: str
    fabric: str
    primary_color: str
    secondary_color: str
    designer_name: str
    created_at: datetime


OrderStatus = Literal["pending", "in_production", "shipped", "completed"]
OrderType = Literal["custom_design", "marketplace_design", "premium_custom"]
FabricUpgrade = Literal[
    "organic_cotton", "premium_silk", "merino_wool", "performance_fabric"
]


class OrderCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    design_id: str
    size: str = Field(min_length=1, max_length=30)
    measurements: dict[str, float] = Field(default_factory=dict)
    notes: str = Field(default="", max_length=2000)
    order_type: OrderType = "custom_design"
    fabric_upgrade: FabricUpgrade | None = None


class OrderStatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: OrderStatus


class OrderResponse(BaseModel):
    id: str
    buyer_id: str
    design_id: str
    design_name: str
    size: str
    measurements: dict[str, float]
    notes: str
    status: OrderStatus
    total_price: float
    created_at: datetime
    updated_at: datetime


ORDER_BASE_PRICES = {
    "custom_design": 89.0,
    "marketplace_design": 65.0,
    "premium_custom": 149.0,
}
FABRIC_UPGRADE_PRICES = {
    "organic_cotton": 15.0,
    "premium_silk": 45.0,
    "merino_wool": 35.0,
    "performance_fabric": 25.0,
}


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict[str, Any]:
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
    return user


def serialize_design(design: dict[str, Any]) -> DesignResponse:
    return DesignResponse(
        id=str(design["_id"]),
        owner_id=design["owner_id"],
        name=design["name"],
        description=design["description"],
        category=design["category"],
        fabric=design["fabric"],
        primary_color=design["primary_color"],
        secondary_color=design["secondary_color"],
        measurements=design["measurements"],
        visibility=design["visibility"],
        version=design["version"],
        created_at=design["created_at"],
        updated_at=design["updated_at"],
    )


def serialize_order(order: dict[str, Any]) -> OrderResponse:
    return OrderResponse(
        id=str(order["_id"]),
        buyer_id=order["buyer_id"],
        design_id=order["design_id"],
        design_name=order["design_name"],
        size=order["size"],
        measurements=order["measurements"],
        notes=order["notes"],
        status=order["status"],
        total_price=order["total_price"],
        created_at=order["created_at"],
        updated_at=order["updated_at"],
    )


def get_owned_design(design_id: str, owner_id: str) -> dict[str, Any]:
    if not ObjectId.is_valid(design_id):
        raise HTTPException(status_code=404, detail="Design not found")

    design = designs_collection.find_one({"_id": ObjectId(design_id)})
    if not design:
        raise HTTPException(status_code=404, detail="Design not found")
    if design["owner_id"] != owner_id:
        raise HTTPException(status_code=403, detail="You do not own this design")
    return design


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


@app.post("/api/designs", response_model=DesignResponse, status_code=201)
async def create_design(
    data: DesignCreate, user: dict[str, Any] = Depends(get_current_user)
):
    now = datetime.now(timezone.utc)
    design = data.model_dump()
    design.update(
        {
            "owner_id": str(user["_id"]),
            "version": 1,
            "created_at": now,
            "updated_at": now,
        }
    )
    result = designs_collection.insert_one(design)
    design["_id"] = result.inserted_id
    return serialize_design(design)


@app.get("/api/designs", response_model=list[DesignResponse])
async def list_designs(user: dict[str, Any] = Depends(get_current_user)):
    designs = designs_collection.find({"owner_id": str(user["_id"])}).sort(
        "created_at", -1
    )
    return [serialize_design(design) for design in designs]


@app.get("/api/marketplace/designs", response_model=list[MarketplaceDesignResponse])
async def list_marketplace_designs():
    designs = designs_collection.find({"visibility": "public"}).sort("created_at", -1)
    marketplace_designs = []
    for design in designs:
        creator = users_collection.find_one({"_id": ObjectId(design["owner_id"])})
        designer_name = (
            creator.get("full_name") or creator.get("username") or "ABP Designs member"
            if creator
            else "ABP Designs member"
        )
        marketplace_designs.append(
            MarketplaceDesignResponse(
                id=str(design["_id"]),
                name=design["name"],
                description=design["description"],
                category=design["category"],
                fabric=design["fabric"],
                primary_color=design["primary_color"],
                secondary_color=design["secondary_color"],
                designer_name=designer_name,
                created_at=design["created_at"],
            )
        )
    return marketplace_designs


@app.get("/api/designs/{design_id}", response_model=DesignResponse)
async def read_design(design_id: str, user: dict[str, Any] = Depends(get_current_user)):
    design = get_owned_design(design_id, str(user["_id"]))
    return serialize_design(design)


@app.patch("/api/designs/{design_id}", response_model=DesignResponse)
async def update_design(
    design_id: str,
    data: DesignUpdate,
    user: dict[str, Any] = Depends(get_current_user),
):
    design = get_owned_design(design_id, str(user["_id"]))
    updates = data.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(
            status_code=422, detail="At least one design field must be provided"
        )

    updates["updated_at"] = datetime.now(timezone.utc)
    designs_collection.update_one(
        {"_id": design["_id"], "owner_id": str(user["_id"])},
        {"$set": updates, "$inc": {"version": 1}},
    )
    updated_design = designs_collection.find_one(
        {"_id": design["_id"], "owner_id": str(user["_id"])}
    )
    if not updated_design:
        raise HTTPException(status_code=404, detail="Design not found")
    return serialize_design(updated_design)


@app.delete("/api/designs/{design_id}", status_code=204)
async def delete_design(
    design_id: str, user: dict[str, Any] = Depends(get_current_user)
):
    design = get_owned_design(design_id, str(user["_id"]))
    result = designs_collection.delete_one(
        {"_id": design["_id"], "owner_id": str(user["_id"])}
    )
    if result.deleted_count != 1:
        raise HTTPException(status_code=404, detail="Design not found")


@app.post("/api/orders", response_model=OrderResponse, status_code=201)
async def create_order(
    data: OrderCreate, user: dict[str, Any] = Depends(get_current_user)
):
    if not ObjectId.is_valid(data.design_id):
        raise HTTPException(status_code=404, detail="Design not found")

    design = designs_collection.find_one({"_id": ObjectId(data.design_id)})
    if not design:
        raise HTTPException(status_code=404, detail="Design not found")

    buyer_id = str(user["_id"])
    if design["owner_id"] != buyer_id and design.get("visibility") != "public":
        raise HTTPException(status_code=404, detail="Design not found")

    now = datetime.now(timezone.utc)
    total_price = ORDER_BASE_PRICES[data.order_type]
    if data.fabric_upgrade:
        total_price += FABRIC_UPGRADE_PRICES[data.fabric_upgrade]
    order = {
        "buyer_id": buyer_id,
        "design_id": str(design["_id"]),
        "design_name": design["name"],
        "size": data.size,
        "measurements": data.measurements,
        "notes": data.notes,
        "status": "pending",
        "total_price": total_price,
        "created_at": now,
        "updated_at": now,
    }
    result = orders_collection.insert_one(order)
    order["_id"] = result.inserted_id
    return serialize_order(order)


@app.get("/api/orders", response_model=list[OrderResponse])
async def list_orders(user: dict[str, Any] = Depends(get_current_user)):
    orders = orders_collection.find({"buyer_id": str(user["_id"])}).sort(
        "created_at", -1
    )
    return [serialize_order(order) for order in orders]


@app.get("/api/orders/{order_id}", response_model=OrderResponse)
async def read_order(order_id: str, user: dict[str, Any] = Depends(get_current_user)):
    if not ObjectId.is_valid(order_id):
        raise HTTPException(status_code=404, detail="Order not found")
    order = orders_collection.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order["buyer_id"] != str(user["_id"]):
        raise HTTPException(status_code=403, detail="You do not own this order")
    return serialize_order(order)


@app.patch("/api/orders/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: str,
    data: OrderStatusUpdate,
    user: dict[str, Any] = Depends(get_current_user),
):
    if not ObjectId.is_valid(order_id):
        raise HTTPException(status_code=404, detail="Order not found")
    order = orders_collection.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order["buyer_id"] != str(user["_id"]):
        raise HTTPException(status_code=403, detail="You do not own this order")

    orders_collection.update_one(
        {"_id": order["_id"], "buyer_id": str(user["_id"])},
        {"$set": {"status": data.status, "updated_at": datetime.now(timezone.utc)}},
    )
    updated_order = orders_collection.find_one(
        {"_id": order["_id"], "buyer_id": str(user["_id"])}
    )
    if not updated_order:
        raise HTTPException(status_code=404, detail="Order not found")
    return serialize_order(updated_order)


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
