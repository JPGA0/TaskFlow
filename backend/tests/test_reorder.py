from __future__ import annotations

import pytest
from httpx import AsyncClient
from starlette import status


def auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


async def register_and_login(client: AsyncClient) -> str:
    payload = {
        "email": "reorder@taskflow.dev",
        "name": "Reorder User",
        "password": "SuperSecure123",
    }
    await client.post("/api/v1/auth/register", json=payload)
    login = await client.post(
        "/api/v1/auth/login",
        json={"email": payload["email"], "password": payload["password"]},
    )
    return login.json()["tokens"]["access_token"]


@pytest.mark.anyio
async def test_reorder_lists_endpoint(client: AsyncClient) -> None:
    token = await register_and_login(client)

    board_res = await client.post(
        "/api/v1/boards/",
        json={"title": "Board", "description": "", "bg_color": "#000", "is_private": True},
        headers=auth_headers(token),
    )
    assert board_res.status_code == status.HTTP_201_CREATED
    board_id = board_res.json()["id"]

    list_a = await client.post(
        "/api/v1/lists/",
        json={"title": "A", "position": 0, "board_id": board_id},
        headers=auth_headers(token),
    )
    list_b = await client.post(
        "/api/v1/lists/",
        json={"title": "B", "position": 1, "board_id": board_id},
        headers=auth_headers(token),
    )
    list_c = await client.post(
        "/api/v1/lists/",
        json={"title": "C", "position": 2, "board_id": board_id},
        headers=auth_headers(token),
    )
    assert list_a.status_code == status.HTTP_201_CREATED
    assert list_b.status_code == status.HTTP_201_CREATED
    assert list_c.status_code == status.HTTP_201_CREATED

    move_res = await client.patch(
        f"/api/v1/lists/{list_c.json()['id']}/reorder",
        json={"position": 0},
        headers=auth_headers(token),
    )
    assert move_res.status_code == status.HTTP_200_OK

    lists_res = await client.get(
        f"/api/v1/lists/board/{board_id}",
        headers=auth_headers(token),
    )
    titles = [l["title"] for l in lists_res.json()]
    assert titles == ["C", "A", "B"]


@pytest.mark.anyio
async def test_move_card_endpoint(client: AsyncClient) -> None:
    token = await register_and_login(client)

    board_res = await client.post(
        "/api/v1/boards/",
        json={"title": "Board", "description": "", "bg_color": "#000", "is_private": True},
        headers=auth_headers(token),
    )
    board_id = board_res.json()["id"]

    list_a = await client.post(
        "/api/v1/lists/",
        json={"title": "A", "position": 0, "board_id": board_id},
        headers=auth_headers(token),
    )
    list_b = await client.post(
        "/api/v1/lists/",
        json={"title": "B", "position": 1, "board_id": board_id},
        headers=auth_headers(token),
    )

    card_1 = await client.post(
        "/api/v1/cards/",
        json={"title": "One", "position": 0, "list_id": list_a.json()["id"]},
        headers=auth_headers(token),
    )
    card_2 = await client.post(
        "/api/v1/cards/",
        json={"title": "Two", "position": 1, "list_id": list_a.json()["id"]},
        headers=auth_headers(token),
    )
    assert card_1.status_code == status.HTTP_201_CREATED
    assert card_2.status_code == status.HTTP_201_CREATED

    move_same = await client.patch(
        f"/api/v1/cards/{card_2.json()['id']}/move",
        json={"list_id": list_a.json()["id"], "position": 0},
        headers=auth_headers(token),
    )
    assert move_same.status_code == status.HTTP_200_OK

    cards_a = await client.get(
        f"/api/v1/cards/list/{list_a.json()['id']}",
        headers=auth_headers(token),
    )
    titles_a = [c["title"] for c in cards_a.json()]
    assert titles_a == ["Two", "One"]

    move_other = await client.patch(
        f"/api/v1/cards/{card_2.json()['id']}/move",
        json={"list_id": list_b.json()["id"], "position": 0},
        headers=auth_headers(token),
    )
    assert move_other.status_code == status.HTTP_200_OK

    cards_a = await client.get(
        f"/api/v1/cards/list/{list_a.json()['id']}",
        headers=auth_headers(token),
    )
    cards_b = await client.get(
        f"/api/v1/cards/list/{list_b.json()['id']}",
        headers=auth_headers(token),
    )

    assert [c["title"] for c in cards_a.json()] == ["One"]
    assert [c["title"] for c in cards_b.json()] == ["Two"]
