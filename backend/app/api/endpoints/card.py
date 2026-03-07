from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.schemas.card import Card, CardCreate, CardUpdate, CardMove
from app.services import card as card_service

router = APIRouter()

@router.post("/", response_model=Card, status_code=status.HTTP_201_CREATED)
async def create_card(
    card_in: CardCreate,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> Card:
    card = await card_service.create_card(session, card_in, current_user.id)
    return Card.model_validate(card)

@router.get("/list/{list_id}", response_model=list[Card])
async def list_cards(
    list_id: str,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> list[Card]:
    cards = await card_service.get_list_cards(session, list_id, current_user.id)
    return [Card.model_validate(c) for c in cards]

@router.get("/{card_id}", response_model=Card)
async def get_card(
    card_id: str,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> Card:
    card = await card_service.get_card(session, card_id, current_user.id)
    if not card:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Card not found")
    return Card.model_validate(card)

@router.patch("/{card_id}", response_model=Card)
async def update_card(
    card_id: str,
    card_in: CardUpdate,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> Card:
    card = await card_service.update_card(session, card_id, card_in, current_user.id)
    if not card:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Card not found")
    return Card.model_validate(card)


@router.patch("/{card_id}/move", response_model=Card)
async def move_card(
    card_id: str,
    card_in: CardMove,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> Card:
    card = await card_service.move_card(
        session,
        card_id,
        card_in.list_id,
        card_in.position,
        current_user.id,
    )
    if not card:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Card not found")
    return Card.model_validate(card)

@router.delete("/{card_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_card(
    card_id: str,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
):
    await card_service.delete_card(session, card_id, current_user.id)
    return None
