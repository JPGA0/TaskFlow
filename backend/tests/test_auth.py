from __future__ import annotations

import pytest
from httpx import AsyncClient
from starlette import status


@pytest.mark.anyio
async def test_register_and_login_flow(client: AsyncClient) -> None:
    payload = {
        "email": "demo@taskflow.dev",
        "name": "Demo User",
        "password": "SuperSecure123",
    }

    register_response = await client.post("/api/v1/auth/register", json=payload)
    assert register_response.status_code == status.HTTP_201_CREATED
    body = register_response.json()
    assert body["user"]["email"] == payload["email"].lower()
    assert "access_token" in body["tokens"]

    login_response = await client.post(
        "/api/v1/auth/login",
        json={"email": payload["email"], "password": payload["password"]},
    )
    assert login_response.status_code == status.HTTP_200_OK
    token = login_response.json()["tokens"]["access_token"]

    me_response = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_response.status_code == status.HTTP_200_OK
    assert me_response.json()["email"] == payload["email"].lower()


@pytest.mark.anyio
async def test_duplicate_registration_returns_conflict(client: AsyncClient) -> None:
    payload = {
        "email": "conflict@taskflow.dev",
        "name": "Conflict User",
        "password": "AnotherSecure123",
    }
    await client.post("/api/v1/auth/register", json=payload)
    duplicate_response = await client.post("/api/v1/auth/register", json=payload)
    assert duplicate_response.status_code == status.HTTP_409_CONFLICT


@pytest.mark.anyio
async def test_login_with_invalid_credentials_fails(client: AsyncClient) -> None:
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "unknown@taskflow.dev", "password": "badpass"},
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.anyio
async def test_me_requires_authentication(client: AsyncClient) -> None:
    response = await client.get("/api/v1/auth/me")
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
