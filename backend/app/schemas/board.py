from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

class BoardBase(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    description: str | None = None
    bg_color: str | None = None
    is_private: bool = True

class BoardCreate(BoardBase):
    pass

class BoardRead(BoardBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_id: str
    created_at: datetime

class BoardUpdate(BoardBase):
    pass
