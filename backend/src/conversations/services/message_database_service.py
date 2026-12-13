import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import DbUser
from conversations.message_role import MessageRole
from conversations.models import DbConversation, DbMessage
from conversations.schemas import MessageSchema
from _utils.pagination import PaginatedResponse, PaginationQuery, get_paginated_response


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
    await get_conversation_for_user(db=db, user=user, conversation_id=conversation_id)

    messages_query = (
        select(DbMessage).where(DbMessage.conversation_id == conversation_id).order_by(DbMessage.sequence_no)
    )
    return await get_paginated_response(
        db=db,
        query=messages_query,
        schema_type=MessageSchema,
        pagination_query=pagination_query,
    )


async def get_conversation_for_user(
    db: AsyncSession,
    user: DbUser,
    conversation_id: uuid.UUID,
) -> DbConversation:
    """
    Get a conversation owned by the authenticated user.

    Args:
        db (AsyncSession): The database session to use for the operation.
        user (DbUser): The authenticated user requesting the conversation.
        conversation_id (uuid.UUID): The conversation identifier.

    Returns:
        DbConversation: The conversation owned by the user.

    Raises:
        HTTPException: If the conversation does not exist or is not owned by the user.
    """
    conversation = await db.scalar(
        select(DbConversation).where(
            DbConversation.id == conversation_id,
            DbConversation.user_id == user.id,
        )
    )
    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    return conversation


async def create_message_in_db(
    db: AsyncSession,
    user: DbUser,
    conversation_id: uuid.UUID,
    role: MessageRole,
    content: str,
) -> MessageSchema:
    """
    Persist a message with the next sequence number in its conversation.

    Args:
        db (AsyncSession): The database session to use for the operation.
        user (DbUser): The authenticated user associated with the conversation.
        conversation_id (uuid.UUID): The conversation identifier.
        role (MessageRole): The server-assigned message role.
        content (str): The message content.

    Returns:
        MessageSchema: The persisted message.

    Raises:
        HTTPException: If the conversation does not exist or is not owned by the user.
    """
    conversation = await db.scalar(
        select(DbConversation)
        .where(
            DbConversation.id == conversation_id,
            DbConversation.user_id == user.id,
        )
        .with_for_update()
    )
    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )

    last_sequence_no = await db.scalar(
        select(func.max(DbMessage.sequence_no)).where(DbMessage.conversation_id == conversation_id)
    )
    message = DbMessage(
        conversation_id=conversation_id,
        sequence_no=(last_sequence_no or 0) + 1,
        role=role,
        content=content,
    )
    db.add(message)
    await db.commit()
    await db.refresh(message)
    return MessageSchema.model_validate(message)
