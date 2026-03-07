from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.models.card import Card

async def create_card(session: AsyncSession, card_in, owner_id: str):
    card = Card(
        title=card_in.title,
        description=card_in.description,
        position=card_in.position,
        due_date=card_in.due_date,
        cover_color=card_in.cover_color,
        list_id=str(card_in.list_id),
        archived=card_in.archived if hasattr(card_in, 'archived') else False,
    )
    session.add(card)
    await session.commit()
    await session.refresh(card)
    return card

async def get_list_cards(session: AsyncSession, list_id: str, owner_id: str):
    result = await session.execute(
        select(Card).where(Card.list_id == list_id).order_by(Card.position)
    )
    return result.scalars().all()

async def get_card(session: AsyncSession, card_id: str, owner_id: str):
    result = await session.execute(select(Card).where(Card.id == card_id))
    return result.scalar_one_or_none()

async def update_card(session: AsyncSession, card_id: str, card_in, owner_id: str):
    card = await get_card(session, card_id, owner_id)
    if not card:
        return None
    for field in ['title', 'description', 'position', 'due_date', 'cover_color', 'list_id', 'archived']:
        if hasattr(card_in, field) and getattr(card_in, field) is not None:
            setattr(card, field, getattr(card_in, field))
    await session.commit()
    await session.refresh(card)
    return card

async def delete_card(session: AsyncSession, card_id: str, owner_id: str):
    card = await get_card(session, card_id, owner_id)
    if card:
        await session.delete(card)
        await session.commit()


async def move_card(session: AsyncSession, card_id: str, target_list_id: str, target_position: int, owner_id: str):
    card = await get_card(session, card_id, owner_id)
    if not card:
        return None

    source_list_id = card.list_id

    if target_position < 0:
        target_position = 0

    if source_list_id == target_list_id:
        cards = await get_list_cards(session, source_list_id, owner_id)
        cards = [c for c in cards if c.id != card_id]
        if target_position > len(cards):
            target_position = len(cards)
        cards.insert(target_position, card)
        for idx, item in enumerate(cards):
            if item.position != idx:
                item.position = idx
    else:
        source_cards = await get_list_cards(session, source_list_id, owner_id)
        source_cards = [c for c in source_cards if c.id != card_id]
        for idx, item in enumerate(source_cards):
            if item.position != idx:
                item.position = idx

        target_cards = await get_list_cards(session, target_list_id, owner_id)
        if target_position > len(target_cards):
            target_position = len(target_cards)
        target_cards.insert(target_position, card)
        card.list_id = target_list_id
        for idx, item in enumerate(target_cards):
            if item.position != idx:
                item.position = idx

    await session.commit()
    await session.refresh(card)
    return card
