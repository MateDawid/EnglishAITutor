import logging
import uuid

from auth.models import DbUser
from _config import settings
from conversations.message_role import MessageRole
from conversations.schemas import MessageCreateEvent
from conversations.services.message_database_service import (
    create_message_in_db,
    get_conversation_for_user,
)
from fastapi import HTTPException, WebSocket, WebSocketDisconnect
from pydantic import ValidationError
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

LOGGER = logging.getLogger(__name__)
MOCK_TUTOR_RESPONSE_CHUNKS = ("This is a ", "mock tutor ", "response.")
MOCK_TUTOR_RESPONSE = "".join(MOCK_TUTOR_RESPONSE_CHUNKS)


class ConversationWebSocketService:
    """Coordinates a WebSocket conversation session."""

    def __init__(
        self,
        websocket: WebSocket,
        conversation_id: uuid.UUID,
        user: DbUser,
        db: AsyncSession,
    ) -> None:
        """
        Initialize a conversation WebSocket service.

        Args:
            websocket (WebSocket): The active WebSocket connection.
            conversation_id (uuid.UUID): The conversation identifier.
            user (DbUser): The authenticated user.
            db (AsyncSession): The database session.
        """
        self.websocket = websocket
        self.conversation_id = conversation_id
        self.user = user
        self.db = db

    async def handle(self) -> None:
        """
        Handle authentication, authorization, and chat events for the connection.
        """
        if not await self._accept_trusted_connection():
            return

        if not await self._authorize_conversation():
            return

        await self._run_message_loop()

    async def _run_message_loop(self) -> None:
        """
        Receive and handle message events until the client disconnects or an error closes the connection.
        """
        while True:
            try:
                raw_event = await self.websocket.receive_text()
            except WebSocketDisconnect:
                return

            should_continue = await self._process_message_event(raw_event)
            if not should_continue:
                return

    async def _process_message_event(self, raw_event: str) -> bool:
        """
        Validate and process a single client message event.

        Args:
            raw_event (str): The serialized event received from the client.

        Returns:
            bool: Whether the connection should continue receiving events.
        """
        try:
            message_event = MessageCreateEvent.model_validate_json(raw_event)
        except ValidationError:
            await self.websocket.send_json({"type": "error", "message": "Invalid message.create event"})
            return True

        try:
            await self._process_valid_message(message_event.content)
        except HTTPException as error:
            await self._send_error_and_close(message=error.detail, close_code=1008)
            return False
        except SQLAlchemyError:
            LOGGER.exception("Failed to persist a conversation message")
            await self._send_error_and_close(message="Unable to process message", close_code=1011)
            return False
        return True

    async def _process_valid_message(self, content: str) -> None:
        """
        Persist a user message and produce the tutor response for it.

        Args:
            content (str): The validated user message content.
        """
        await create_message_in_db(
            db=self.db,
            user=self.user,
            conversation_id=self.conversation_id,
            role=MessageRole.USER,
            content=content,
        )
        await self._send_mock_tutor_response()

    async def _send_mock_tutor_response(self) -> None:
        """Stream and persist the mock tutor response."""
        for content_delta in MOCK_TUTOR_RESPONSE_CHUNKS:
            await self.websocket.send_json({"type": "assistant.delta", "content": content_delta})

        tutor_message = await create_message_in_db(
            db=self.db,
            user=self.user,
            conversation_id=self.conversation_id,
            role=MessageRole.ASSISTANT,
            content=MOCK_TUTOR_RESPONSE,
        )
        await self.websocket.send_json(
            {
                "type": "assistant.completed",
                "message": tutor_message.model_dump(mode="json"),
            }
        )

    async def _accept_trusted_connection(self) -> bool:
        """
        Accept the WebSocket connection only when its origin is trusted.

        Returns:
            bool: Whether the connection was accepted.
        """
        if self.websocket.headers.get("origin") not in settings.trusted_frontend_origins:
            await self.websocket.close(code=1008)
            return False

        await self.websocket.accept()
        return True

    async def _authorize_conversation(self) -> bool:
        """
        Verify that the authenticated user owns the requested conversation.

        Returns:
            bool: Whether the user may access the conversation.
        """
        try:
            await get_conversation_for_user(
                db=self.db,
                user=self.user,
                conversation_id=self.conversation_id,
            )
            await self.db.commit()
        except HTTPException as error:
            await self._send_error_and_close(message=error.detail, close_code=1008)
            return False
        return True

    async def _send_error_and_close(self, message: str, close_code: int) -> None:
        """
        Roll back pending database work, send an error event, and close the connection.

        Args:
            message (str): The error message to send to the client.
            close_code (int): The WebSocket close code.
        """
        await self.db.rollback()
        await self.websocket.send_json({"type": "error", "message": message})
        await self.websocket.close(code=close_code)
