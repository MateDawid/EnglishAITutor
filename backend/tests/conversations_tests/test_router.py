from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import DbUser
from conversations.message_role import MessageRole
from conversations.models import DbConversation, DbMessage
from factories.user import UserFactory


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
