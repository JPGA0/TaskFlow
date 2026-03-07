from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict

class CardBase(BaseModel):
    title: str = Field(..., max_length=120)
    description: Optional[str] = Field(None, max_length=1000)
    position: int = Field(..., ge=0)
    due_date: Optional[datetime] = None
    cover_color: Optional[str] = Field(None, max_length=32)
    list_id: str = Field(..., min_length=36, max_length=36)

class CardCreate(CardBase):
    pass

class CardUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=120)
    description: Optional[str] = None
    position: Optional[int] = Field(None, ge=0)
    due_date: Optional[datetime] = None
    cover_color: Optional[str] = None
    list_id: Optional[str] = Field(None, min_length=36, max_length=36)
    archived: Optional[bool] = None


class CardMove(BaseModel):
    list_id: str = Field(..., min_length=36, max_length=36)
    position: int = Field(..., ge=0)

class Card(CardBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    archived: bool
    created_at: datetime
