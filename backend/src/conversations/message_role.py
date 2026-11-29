from enum import Enum


class MessageRole(str, Enum):
    """Roles that can be assigned to a conversation message."""

    USER = "USER"
    ASSISTANT = "ASSISTANT"
