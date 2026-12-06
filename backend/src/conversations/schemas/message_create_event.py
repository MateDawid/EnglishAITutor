from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class MessageCreateEvent(BaseModel):
    """Client event for submitting a user message over WebSocket."""

    model_config = ConfigDict(extra="forbid")

    type: Literal["message.create"]
    content: str = Field(min_length=1)
