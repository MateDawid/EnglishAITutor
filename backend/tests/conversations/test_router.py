import uuid
from collections.abc import AsyncGenerator

import pytest
from httpx import AsyncClient
from fastapi.testclient import TestClient
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker

from auth.constants import ACCESS_TOKEN_COOKIE_NAME
from auth.models import DbUser
from auth.services.token_service import create_access_token
from _config import settings
from conversations.message_role import MessageRole
from conversations.models import DbConversation, DbMessage
from conversations.services.conversation_websocket_service import MOCK_TUTOR_RESPONSE
from tests.__test_utils.factories.user import UserFactory
from main import app
from _utils.database import get_db


@pytest.fixture
async def websocket_context(
    test_engine: AsyncEngine,
) -> AsyncGenerator[tuple[DbUser, uuid.UUID, TestClient, async_sessionmaker[AsyncSession]], None]:
    """
    Create an authenticated WebSocket client and an owned conversation.

    Args:
        test_engine (AsyncEngine): The database engine used by the test.

    Yields:
        tuple: The user, conversation identifier, client, and session factory.
    """
    session_factory = async_sessionmaker(test_engine, expire_on_commit=False)
    user = DbUser(email=f"{uuid.uuid4()}@example.com", password_hash="unused")
    async with session_factory() as db:
        db.add(user)
        await db.flush()
        conversation = DbConversation(user_id=user.id)
        db.add(conversation)
        await db.commit()
        await db.refresh(user)
        await db.refresh(conversation)

    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        async with session_factory() as db:
            yield db

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as client:
            client.cookies.set(
                ACCESS_TOKEN_COOKIE_NAME,
                create_access_token({"sub": str(user.id)}),
            )
            yield user, conversation.id, client, session_factory
    finally:
        app.dependency_overrides.pop(get_db, None)
        async with session_factory() as db:
            await db.execute(delete(DbConversation).where(DbConversation.id == conversation.id))
            await db.execute(delete(DbUser).where(DbUser.id == user.id))
            await db.commit()


class TestConversationCreateView:
    """Tests for POST /conversations."""

    async def test_create_view_creates_conversation_for_authenticated_user(
        self,
        authenticated_client: AsyncClient,
        db_session: AsyncSession,
        test_user: DbUser,
    ) -> None:
        """
        GIVEN: An authenticated user and a conversation title.
        WHEN: POST /conversations is called.
        THEN: A conversation owned by that user is returned.
        """
        response = await authenticated_client.post("/conversations", json={"title": "English practice"})

        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "English practice"
        assert "id" in data
        assert "created_at" in data
        assert "updated_at" in data

        result = await db_session.execute(select(DbConversation))
        conversation = result.scalar_one()
        assert conversation.user_id == test_user.id
        assert str(conversation.id) == data["id"]

    async def test_create_view_requires_authentication(
        self,
        client: AsyncClient,
    ) -> None:
        """
        GIVEN: A request without authentication.
        WHEN: POST /conversations is called.
        THEN: 401 Unauthorized is returned.
        """
        response = await client.post("/conversations", json={"title": "English practice"})

        assert response.status_code == 401

    async def test_create_view_requires_title(
        self,
        authenticated_client: AsyncClient,
    ) -> None:
        """
        GIVEN: An authenticated request without a title.
        WHEN: POST /conversations is called.
        THEN: 422 Unprocessable Entity is returned.
        """
        response = await authenticated_client.post("/conversations", json={})

        assert response.status_code == 422


class TestConversationListView:
    """Tests for GET /conversations."""

    async def test_list_view_returns_only_authenticated_users_conversations(
        self,
        authenticated_client: AsyncClient,
        db_session: AsyncSession,
        test_user: DbUser,
    ) -> None:
        """
        GIVEN: Conversations belonging to the authenticated user and another user.
        WHEN: GET /conversations is called.
        THEN: Only the authenticated user's paginated conversations are returned.
        """
        UserFactory._meta.sqlalchemy_session = db_session
        other_user = UserFactory.build(email="other@example.com")
        db_session.add(other_user)
        await db_session.flush()

        own_conversation = DbConversation(user_id=test_user.id, title="My practice")
        other_conversation = DbConversation(user_id=other_user.id, title="Other practice")
        db_session.add_all([own_conversation, other_conversation])
        await db_session.flush()

        response = await authenticated_client.get("/conversations?page=1&page_size=1")

        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 1
        assert data["page"] == 1
        assert data["page_size"] == 1
        assert len(data["items"]) == 1
        assert data["items"][0]["id"] == str(own_conversation.id)
        assert data["items"][0]["title"] == "My practice"
        assert "created_at" in data["items"][0]
        assert "updated_at" in data["items"][0]

    async def test_list_view_requires_authentication(
        self,
        client: AsyncClient,
    ) -> None:
        """
        GIVEN: A request without authentication.
        WHEN: GET /conversations is called.
        THEN: 401 Unauthorized is returned.
        """
        response = await client.get("/conversations")

        assert response.status_code == 401


class TestConversationMessagesView:
    """Tests for GET /conversations/{conversation_id}/messages."""

    async def test_message_list_view_returns_ordered_paginated_messages(
        self,
        authenticated_client: AsyncClient,
        db_session: AsyncSession,
        test_user: DbUser,
    ) -> None:
        """
        GIVEN: A conversation with messages in different sequence order.
        WHEN: Its messages are requested with pagination.
        THEN: Ordered message data and pagination metadata are returned.
        """
        conversation = DbConversation(user_id=test_user.id, title="My practice")
        db_session.add(conversation)
        await db_session.flush()
        db_session.add_all(
            [
                DbMessage(
                    conversation_id=conversation.id,
                    sequence_no=2,
                    role=MessageRole.ASSISTANT,
                    content="Second",
                ),
                DbMessage(
                    conversation_id=conversation.id,
                    sequence_no=1,
                    role=MessageRole.USER,
                    content="First",
                ),
            ]
        )
        await db_session.flush()

        response = await authenticated_client.get(f"/conversations/{conversation.id}/messages?page=1&page_size=1")

        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 2
        assert data["page"] == 1
        assert data["page_size"] == 1
        assert data["items"][0]["sequence_no"] == 1
        assert data["items"][0]["role"] == "USER"
        assert data["items"][0]["content"] == "First"

    async def test_message_list_view_hides_conversations_owned_by_other_users(
        self,
        authenticated_client: AsyncClient,
        db_session: AsyncSession,
    ) -> None:
        """
        GIVEN: A conversation owned by another user.
        WHEN: The authenticated user requests its messages.
        THEN: A not-found response is returned.
        """
        UserFactory._meta.sqlalchemy_session = db_session
        other_user = UserFactory.build(email="other@example.com")
        db_session.add(other_user)
        await db_session.flush()
        conversation = DbConversation(user_id=other_user.id, title="Other practice")
        db_session.add(conversation)
        await db_session.flush()

        response = await authenticated_client.get(f"/conversations/{conversation.id}/messages")

        assert response.status_code == 404

    async def test_message_list_view_requires_authentication(
        self,
        client: AsyncClient,
        db_session: AsyncSession,
        test_user: DbUser,
    ) -> None:
        """
        GIVEN: A conversation and a request without authentication.
        WHEN: The conversation's messages are requested.
        THEN: Unauthorized is returned.
        """
        conversation = DbConversation(user_id=test_user.id, title="My practice")
        db_session.add(conversation)
        await db_session.flush()

        response = await client.get(f"/conversations/{conversation.id}/messages")

        assert response.status_code == 401


@pytest.mark.usefixtures("setup_database")
@pytest.mark.anyio
class TestConversationWebSocketView:
    """Tests for the conversation WebSocket endpoint."""

    async def test_websocket_endpoint_streams_and_persists_chat_messages(
        self,
        websocket_context: tuple[DbUser, uuid.UUID, TestClient, async_sessionmaker[AsyncSession]],
    ) -> None:
        """
        GIVEN: An authenticated user connected to an owned conversation.
        WHEN: A valid message.create event is sent through the endpoint.
        THEN: The mock reply is streamed and both messages are persisted.
        """
        _, conversation_id, client, session_factory = websocket_context
        path = f"/conversations/{conversation_id}/ws"

        with client.websocket_connect(path, headers={"origin": settings.trusted_frontend_origins[0]}) as websocket:
            websocket.send_json({"type": "message.create", "content": "Can you explain the past tense?"})
            events = []
            while True:
                event = websocket.receive_json()
                events.append(event)
                if event["type"] == "assistant.completed":
                    break

        deltas = [event["content"] for event in events if event["type"] == "assistant.delta"]
        completed_message = events[-1]["message"]
        assert "".join(deltas) == MOCK_TUTOR_RESPONSE
        assert completed_message["sequence_no"] == 2
        assert completed_message["role"] == "ASSISTANT"
        assert completed_message["content"] == MOCK_TUTOR_RESPONSE

        async with session_factory() as db:
            result = await db.execute(
                select(DbMessage).where(DbMessage.conversation_id == conversation_id).order_by(DbMessage.sequence_no)
            )
            messages = result.scalars().all()

        assert [(message.sequence_no, message.role, message.content) for message in messages] == [
            (1, MessageRole.USER, "Can you explain the past tense?"),
            (2, MessageRole.ASSISTANT, MOCK_TUTOR_RESPONSE),
        ]
