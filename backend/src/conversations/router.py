from typing import Annotated
import uuid

from auth.models import DbUser
from auth.services.current_user_service import get_current_user_from_db
from conversations.schemas import ConversationCreateSchema, ConversationSchema, MessageSchema
from conversations.services import (
    ConversationWebSocketService,
    create_conversation_in_db,
    get_conversations_from_db,
    get_messages_from_db,
)
from fastapi import APIRouter, Depends, WebSocket, status
from sqlalchemy.ext.asyncio import AsyncSession
from _utils.database import get_db
from _utils.pagination import PaginatedResponse, PaginationQuery

router = APIRouter()


@router.post("", response_model=ConversationSchema, status_code=status.HTTP_201_CREATED)
async def conversation_create_view(
    conversation: ConversationCreateSchema,
    user: Annotated[DbUser, Depends(get_current_user_from_db)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ConversationSchema:
    """
    Create a conversation for the current authenticated user.

    Args:
        conversation (ConversationCreateSchema): The conversation data to create.
        user (DbUser): The current authenticated user.
        db (AsyncSession): The database session.

    Returns:
        ConversationSchema: The newly created conversation.
    """
    return await create_conversation_in_db(db=db, user=user, conversation=conversation)


@router.get("", response_model=PaginatedResponse[ConversationSchema], status_code=status.HTTP_200_OK)
async def conversation_list_view(
    user: Annotated[DbUser, Depends(get_current_user_from_db)],
    db: Annotated[AsyncSession, Depends(get_db)],
    pagination_query: Annotated[PaginationQuery, Depends()],
) -> PaginatedResponse[ConversationSchema]:
    """
    Retrieve the current user's conversations.

    Args:
        user (DbUser): The current authenticated user.
        db (AsyncSession): The database session.
        pagination_query (PaginationQuery): The pagination query parameters.

    Returns:
        PaginatedResponse[ConversationSchema]: The user's paginated conversations.
    """
    return await get_conversations_from_db(db=db, user=user, pagination_query=pagination_query)


@router.get(
    "/{conversation_id}/messages",
    response_model=PaginatedResponse[MessageSchema],
    status_code=status.HTTP_200_OK,
)
async def message_list_view(
    conversation_id: uuid.UUID,
    user: Annotated[DbUser, Depends(get_current_user_from_db)],
    db: Annotated[AsyncSession, Depends(get_db)],
    pagination_query: Annotated[PaginationQuery, Depends()],
) -> PaginatedResponse[MessageSchema]:
    """
    Retrieve ordered messages for a conversation owned by the current user.

    Args:
        conversation_id (uuid.UUID): The conversation identifier.
        user (DbUser): The current authenticated user.
        db (AsyncSession): The database session.
        pagination_query (PaginationQuery): The pagination query parameters.

    Returns:
        PaginatedResponse[MessageSchema]: The conversation's paginated messages.
    """
    return await get_messages_from_db(
        db=db,
        user=user,
        conversation_id=conversation_id,
        pagination_query=pagination_query,
    )


@router.websocket("/{conversation_id}/ws")
async def conversation_websocket_view(
    websocket: WebSocket,
    conversation_id: uuid.UUID,
    user: Annotated[DbUser, Depends(get_current_user_from_db)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    """
    Handle the WebSocket endpoint for an owned conversation.

    Args:
        websocket (WebSocket): The active WebSocket connection.
        conversation_id (uuid.UUID): The conversation identifier.
        user (DbUser): The current authenticated user.
        db (AsyncSession): The database session.
    """
    service = ConversationWebSocketService(
        websocket=websocket,
        conversation_id=conversation_id,
        user=user,
        db=db,
    )
    await service.handle()
