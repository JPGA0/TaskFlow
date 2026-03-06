from fastapi import APIRouter


from app.api.endpoints import auth, board, list, card

router = APIRouter()
router.include_router(auth.router, prefix="/auth", tags=["Auth"])
router.include_router(board.router, prefix="/boards", tags=["Boards"])
router.include_router(list.router, prefix="/lists", tags=["Lists"])
router.include_router(card.router, prefix="/cards", tags=["Cards"])


@router.get("/health", tags=["System"], summary="Service heartbeat")
async def healthcheck() -> dict[str, str]:
    """Simple readiness probe used by monitors, uptime checks, and CI smoke tests."""
    return {"status": "ok"}
