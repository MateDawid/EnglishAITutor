import pytest
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import DbUser
from conversations.message_role import MessageRole
from conversations.models import DbConversation, DbMessage
from conversations.schemas import MessageSchema
from conversations.services.message_database_service import get_messages_from_db
from tests.__test_utils.factories.user import UserFactory
from _utils.pagination import PaginatedResponse, PaginationQuery


@pytest.mark.asyncio
class TestGetMessagesFromDbFunction:
    """Tests for get_messages_from_db."""

    async def test_get_messages_from_db_orders_and_paginates_conversation_history(
        self,
        test_user: DbUser,
        db_session: AsyncSession,
    ) -> None:
        """
        GIVEN: A conversation containing messages with distinct sequence numbers.
        WHEN: Messages are requested across pages.
        THEN: Messages are ordered and paginated within that conversation.
        """
        conversation = DbConversation(user_id=test_user.id, title="My practice")
        db_session.add(conversation)
        await db_session.flush()
        db_session.add_all(
            [
                DbMessage(
                    conversation_id=conversation.id,
                    sequence_no=3,
                    role=MessageRole.ASSISTANT,
                    content="Third",
                ),
                DbMessage(
                    conversation_id=conversation.id,
                    sequence_no=1,
                    role=MessageRole.USER,
                    content="First",
                ),
                DbMessage(
                    conversation_id=conversation.id,
                    sequence_no=2,
                    role=MessageRole.ASSISTANT,
                    content="Second",
                ),
            ]
        )
        await db_session.flush()

        first_page = await get_messages_from_db(
            db=db_session,
            user=test_user,
            conversation_id=conversation.id,
            pagination_query=PaginationQuery(page=1, page_size=2),
        )
        second_page = await get_messages_from_db(
            db=db_session,
            user=test_user,
            conversation_id=conversation.id,
            pagination_query=PaginationQuery(page=2, page_size=2),
        )

        assert isinstance(first_page, PaginatedResponse)
        assert first_page.total == 3
        assert [message.sequence_no for message in first_page.items] == [1, 2]
        assert isinstance(first_page.items[0], MessageSchema)
        assert second_page.total == 3
        assert [message.sequence_no for message in second_page.items] == [3]

    async def test_get_messages_from_db_rejects_another_users_conversation(
        self,
        test_user: DbUser,
        db_session: AsyncSession,
    ) -> None:
        """
        GIVEN: A conversation owned by another user.
        WHEN: The current user requests its messages.
        THEN: A not-found exception is raised.
        """
        UserFactory._meta.sqlalchemy_session = db_session
        other_user = UserFactory.build(email="other@example.com")
        db_session.add(other_user)
        await db_session.flush()
        conversation = DbConversation(user_id=other_user.id, title="Other practice")
        db_session.add(conversation)
        await db_session.flush()

        with pytest.raises(HTTPException) as exception_info:
            await get_messages_from_db(
                db=db_session,
                user=test_user,
                conversation_id=conversation.id,
                pagination_query=PaginationQuery(),
            )

        assert exception_info.value.status_code == 404
