import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict

from conversations.message_role import MessageRole


class MessageSchema(BaseModel):
    """Schema for a message returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    sequence_no: int
    role: MessageRole
    content: str
    created_at: datetime
