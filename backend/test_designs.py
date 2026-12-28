import os
from datetime import datetime
from types import SimpleNamespace

os.environ.setdefault("JWT_SECRET", "design-api-tests-use-a-local-secret-key")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:8081")

from bson import ObjectId
from fastapi.testclient import TestClient

import server


class FakeCursor:
    def __init__(self, documents):
        self.documents = documents

    def sort(self, field, direction):
        return FakeCursor(
            sorted(self.documents, key=lambda item: item[field], reverse=direction < 0)
        )

    def __iter__(self):
        return iter(self.documents)


class FakeCollection:
    def __init__(self, documents=()):
        self.documents = list(documents)

    def find_one(self, query):
        return next(
            (
                document
                for document in self.documents
                if all(document.get(key) == value for key, value in query.items())
            ),
            None,
        )

    def find(self, query):
        return FakeCursor(
            [
                document
                for document in self.documents
                if all(document.get(key) == value for key, value in query.items())
            ]
        )

    def insert_one(self, document):
        document = dict(document)
        document["_id"] = ObjectId()
        self.documents.append(document)
        return SimpleNamespace(inserted_id=document["_id"])

    def update_one(self, query, update):
        document = self.find_one(query)
        if document:
            document.update(update["$set"])
            for key, increment in update.get("$inc", {}).items():
                document[key] += increment

    def delete_one(self, query):
        document = self.find_one(query)
        if document:
            self.documents.remove(document)
            return SimpleNamespace(deleted_count=1)
        return SimpleNamespace(deleted_count=0)


def test_design_crud_is_restricted_to_owner(monkeypatch):
    owner_a = {"_id": ObjectId(), "email": "a@example.test"}
    owner_b = {"_id": ObjectId(), "email": "b@example.test"}
    monkeypatch.setattr(server, "users_collection", FakeCollection([owner_a, owner_b]))
    monkeypatch.setattr(server, "designs_collection", FakeCollection())
    client = TestClient(server.app)
    headers_a = {"Authorization": f"Bearer {server.create_token(owner_a['email'])}"}
    headers_b = {"Authorization": f"Bearer {server.create_token(owner_b['email'])}"}

    created = client.post(
        "/api/designs",
        headers=headers_a,
        json={
            "name": "Summer shirt",
            "description": "Light cotton",
            "category": "shirt",
            "fabric": "cotton",
            "primary_color": "#FF0000",
            "secondary_color": "#FFFFFF",
            "measurements": {"chest": 92},
        },
    )
    assert created.status_code == 201
    design = created.json()
    design_id = design["id"]
    assert design["owner_id"] == str(owner_a["_id"])
    assert design["visibility"] == "private"
    assert design["version"] == 1
    assert datetime.fromisoformat(design["created_at"])

    assert [
        item["id"] for item in client.get("/api/designs", headers=headers_a).json()
    ] == [design_id]
    assert client.get("/api/designs", headers=headers_b).json() == []
    assert client.get(f"/api/designs/{design_id}", headers=headers_b).status_code == 403
    assert (
        client.patch(
            f"/api/designs/{design_id}",
            headers=headers_b,
            json={"name": "Hijacked"},
        ).status_code
        == 403
    )
    assert (
        client.delete(f"/api/designs/{design_id}", headers=headers_b).status_code == 403
    )

    loaded = client.get(f"/api/designs/{design_id}", headers=headers_a)
    assert loaded.status_code == 200
    updated = client.patch(
        f"/api/designs/{design_id}",
        headers=headers_a,
        json={"name": "Updated shirt", "visibility": "public"},
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Updated shirt"
    assert updated.json()["version"] == 2
    assert (
        client.patch(
            f"/api/designs/{design_id}",
            headers=headers_a,
            json={"owner_id": str(owner_b["_id"])},
        ).status_code
        == 422
    )
    assert (
        client.patch(
            f"/api/designs/{design_id}",
            headers=headers_a,
            json={"name": None},
        ).status_code
        == 422
    )
    assert (
        client.delete(f"/api/designs/{design_id}", headers=headers_a).status_code == 204
    )
    assert client.get(f"/api/designs/{design_id}", headers=headers_a).status_code == 404


def test_marketplace_visibility_orders_and_ownership(monkeypatch):
    owner_a = {
        "_id": ObjectId(),
        "email": "a@example.test",
        "username": "designer_a",
        "full_name": "Designer A",
        "password": "must-not-be-public",
    }
    owner_b = {
        "_id": ObjectId(),
        "email": "b@example.test",
        "username": "designer_b",
        "full_name": "Designer B",
        "password": "must-not-be-public",
    }
    monkeypatch.setattr(server, "users_collection", FakeCollection([owner_a, owner_b]))
    monkeypatch.setattr(server, "designs_collection", FakeCollection())
    orders = FakeCollection()
    monkeypatch.setattr(server, "orders_collection", orders)
    client = TestClient(server.app)
    headers_a = {"Authorization": f"Bearer {server.create_token(owner_a['email'])}"}
    headers_b = {"Authorization": f"Bearer {server.create_token(owner_b['email'])}"}

    def create_design(headers, name, visibility="private"):
        response = client.post(
            "/api/designs",
            headers=headers,
            json={
                "name": name,
                "description": "Made to measure",
                "category": "shirt",
                "fabric": "cotton",
                "measurements": {"chest": 92},
                "visibility": visibility,
            },
        )
        assert response.status_code == 201
        return response.json()

    private_design = create_design(headers_a, "Private shirt")
    public_design = create_design(headers_b, "Public jacket", "public")
    another_private_design = create_design(headers_b, "Other private design")

    marketplace = client.get("/api/marketplace/designs")
    assert marketplace.status_code == 200
    assert [item["id"] for item in marketplace.json()] == [public_design["id"]]
    public_listing = marketplace.json()[0]
    assert public_listing["designer_name"] == "Designer B"
    assert "measurements" not in public_listing
    assert "owner_id" not in public_listing
    assert "email" not in public_listing
    assert "password" not in public_listing

    order_payload = {
        "design_id": private_design["id"],
        "size": "M",
        "measurements": {"chest": 96},
        "notes": "Short sleeves",
        "order_type": "custom_design",
        "fabric_upgrade": "organic_cotton",
    }
    own_order_response = client.post("/api/orders", headers=headers_a, json=order_payload)
    assert own_order_response.status_code == 201
    own_order = own_order_response.json()
    assert own_order["buyer_id"] == str(owner_a["_id"])
    assert own_order["total_price"] == 104.0
    assert own_order["status"] == "pending"
    assert client.post(
        "/api/orders",
        headers=headers_a,
        json={
            **order_payload,
            "buyer_id": str(owner_b["_id"]),
            "total_price": 0,
        },
    ).status_code == 422

    public_order_response = client.post(
        "/api/orders",
        headers=headers_a,
        json={**order_payload, "design_id": public_design["id"], "fabric_upgrade": None},
    )
    assert public_order_response.status_code == 201
    assert public_order_response.json()["design_name"] == "Public jacket"
    assert public_order_response.json()["total_price"] == 89.0

    assert client.post(
        "/api/orders",
        headers=headers_a,
        json={**order_payload, "design_id": another_private_design["id"]},
    ).status_code == 404
    assert {
        item["id"] for item in client.get("/api/orders", headers=headers_a).json()
    } == {own_order["id"], public_order_response.json()["id"]}

    assert client.get(f"/api/orders/{own_order['id']}", headers=headers_a).status_code == 200
    assert (
        client.patch(
            f"/api/orders/{own_order['id']}/status",
            headers=headers_a,
            json={"status": "in_production"},
        ).json()["status"]
        == "in_production"
    )
    assert (
        client.patch(
            f"/api/orders/{own_order['id']}/status",
            headers=headers_a,
            json={"status": "invalid"},
        ).status_code
        == 422
    )

    other_order = client.post(
        "/api/orders",
        headers=headers_b,
        json={**order_payload, "design_id": another_private_design["id"]},
    ).json()
    assert client.get(f"/api/orders/{other_order['id']}", headers=headers_a).status_code == 403
    assert (
        client.patch(
            f"/api/orders/{other_order['id']}/status",
            headers=headers_a,
            json={"status": "completed"},
        ).status_code
        == 403
    )
    assert client.get("/api/orders", headers=headers_b).json()[0]["buyer_id"] == str(
        owner_b["_id"]
    )
