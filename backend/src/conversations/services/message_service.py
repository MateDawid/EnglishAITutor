import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import DbUser
from conversations.models import DbConversation, DbMessage
from conversations.schemas import MessageSchema
from utils.pagination import PaginatedResponse, PaginationQuery, get_paginated_response


async def get_messages_from_db(
    db: AsyncSession,
    user: DbUser,
    conversation_id: uuid.UUID,
    pagination_query: PaginationQuery,
) -> PaginatedResponse[MessageSchema]:
    """
    Get an authenticated user's ordered messages for a conversation.

    Args:
        db (AsyncSession): The database session to use for the operation.
        user (DbUser): The authenticated user requesting the messages.
        conversation_id (uuid.UUID): The conversation identifier.
        pagination_query (PaginationQuery): The pagination query parameters.

    Returns:
        PaginatedResponse[MessageSchema]: The conversation's paginated messages.

    Raises:
        HTTPException: If the conversation does not exist or is not owned by the user.
    """
    conversation_query = select(DbConversation.id).where(
        DbConversation.id == conversation_id,
        DbConversation.user_id == user.id,
    )
    if await db.scalar(conversation_query) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )

    messages_query = (
        select(DbMessage).where(DbMessage.conversation_id == conversation_id).order_by(DbMessage.sequence_no)
    )
    return await get_paginated_response(
        db=db,
        query=messages_query,
        schema_type=MessageSchema,
        pagination_query=pagination_query,
    )
