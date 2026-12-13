import json
import uuid
from dataclasses import dataclass
from datetime import UTC, datetime
from unittest.mock import AsyncMock, MagicMock

import pytest
from fastapi import HTTPException, WebSocket
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.websockets import WebSocketDisconnect

from auth.models import DbUser
from _config import settings
from conversations.message_role import MessageRole
from conversations.schemas import MessageSchema
from conversations.services import conversation_websocket_service
from conversations.services.conversation_websocket_service import (
    MOCK_TUTOR_RESPONSE,
    ConversationWebSocketService,
)


@dataclass
class WebSocketServiceContext:
    """Dependencies prepared for testing a conversation WebSocket service."""

    service: ConversationWebSocketService
    websocket: AsyncMock
    db: AsyncMock
    create_message: AsyncMock
    get_conversation: AsyncMock


@pytest.fixture
def websocket_service_context(monkeypatch: pytest.MonkeyPatch) -> WebSocketServiceContext:
    """
    Create a WebSocket service with mocked persistence dependencies.

    Args:
        monkeypatch (pytest.MonkeyPatch): Pytest patching fixture.

    Returns:
        WebSocketServiceContext: The service and its test doubles.
    """
    websocket = AsyncMock(spec=WebSocket)
    websocket.headers = {"origin": settings.trusted_frontend_origins[0]}
    websocket.receive_text.side_effect = [
        json.dumps({"type": "message.create", "content": "Hello"}),
        WebSocketDisconnect(code=1000),
    ]

    db = AsyncMock(spec=AsyncSession)
    user = MagicMock(spec=DbUser)
    user.id = uuid.uuid4()
    conversation_id = uuid.uuid4()

    create_message = AsyncMock(
        side_effect=[
            MessageSchema(
                id=uuid.uuid4(),
                sequence_no=1,
                role=MessageRole.USER,
                content="Hello",
                created_at=datetime.now(UTC),
            ),
            MessageSchema(
                id=uuid.uuid4(),
                sequence_no=2,
                role=MessageRole.ASSISTANT,
                content=MOCK_TUTOR_RESPONSE,
                created_at=datetime.now(UTC),
            ),
        ]
    )
    get_conversation = AsyncMock()
    monkeypatch.setattr(conversation_websocket_service, "create_message_in_db", create_message)
    monkeypatch.setattr(conversation_websocket_service, "get_conversation_for_user", get_conversation)

    service = ConversationWebSocketService(
        websocket=websocket,
        conversation_id=conversation_id,
        user=user,
        db=db,
    )
    return WebSocketServiceContext(
        service=service,
        websocket=websocket,
        db=db,
        create_message=create_message,
        get_conversation=get_conversation,
    )


@pytest.mark.anyio
class TestConversationWebSocketService:
    """Tests for ConversationWebSocketService."""

    async def test_handle_persists_user_message_and_streams_tutor_response(
        self,
        websocket_service_context: WebSocketServiceContext,
    ) -> None:
        """
        GIVEN: A trusted connection to an owned conversation.
        WHEN: A valid message.create event is received.
        THEN: Both roles are persisted and the tutor response is streamed.
        """
        context = websocket_service_context

        await context.service.handle()

        assert [call.kwargs["role"] for call in context.create_message.await_args_list] == [
            MessageRole.USER,
            MessageRole.ASSISTANT,
        ]
        assert [call.kwargs["content"] for call in context.create_message.await_args_list] == [
            "Hello",
            MOCK_TUTOR_RESPONSE,
        ]
        sent_events = [call.args[0] for call in context.websocket.send_json.await_args_list]
        assert [event["type"] for event in sent_events] == [
            "assistant.delta",
            "assistant.delta",
            "assistant.delta",
            "assistant.completed",
        ]
        assert "".join(event["content"] for event in sent_events[:-1]) == MOCK_TUTOR_RESPONSE

    async def test_handle_rejects_untrusted_origin(
        self,
        websocket_service_context: WebSocketServiceContext,
    ) -> None:
        """
        GIVEN: A WebSocket connection from an untrusted origin.
        WHEN: The service handles the connection.
        THEN: The connection is closed without accepting or processing events.
        """
        context = websocket_service_context
        context.websocket.headers = {"origin": "https://untrusted.example"}

        await context.service.handle()

        context.websocket.close.assert_awaited_once_with(code=1008)
        context.websocket.accept.assert_not_awaited()
        context.get_conversation.assert_not_awaited()

    async def test_handle_closes_when_conversation_is_not_available(
        self,
        websocket_service_context: WebSocketServiceContext,
    ) -> None:
        """
        GIVEN: An authenticated connection to a conversation the user cannot access.
        WHEN: The service authorizes the connection.
        THEN: An error is sent and the connection is closed.
        """
        context = websocket_service_context
        context.get_conversation.side_effect = HTTPException(status_code=404, detail="Conversation not found")

        await context.service.handle()

        context.db.rollback.assert_awaited_once()
        context.websocket.send_json.assert_awaited_once_with({"type": "error", "message": "Conversation not found"})
        context.websocket.close.assert_awaited_once_with(code=1008)
        context.websocket.receive_text.assert_not_awaited()

    async def test_handle_reports_invalid_events_and_keeps_connection_open(
        self,
        websocket_service_context: WebSocketServiceContext,
    ) -> None:
        """
        GIVEN: A trusted connection that receives a malformed event.
        WHEN: The service validates the event.
        THEN: It reports the error and continues listening.
        """
        context = websocket_service_context
        context.websocket.receive_text.side_effect = [
            json.dumps({"type": "message.create", "content": "Hello", "role": "ASSISTANT"}),
            WebSocketDisconnect(code=1000),
        ]

        await context.service.handle()

        context.websocket.send_json.assert_awaited_once_with(
            {"type": "error", "message": "Invalid message.create event"}
        )
        assert context.websocket.receive_text.await_count == 2
        context.create_message.assert_not_awaited()
