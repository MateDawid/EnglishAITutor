import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import DbUser
from conversations.message_role import MessageRole
from conversations.models import DbConversation, DbMessage


class TestDbMessageModel:
    """Tests for persisted conversation messages."""

    @pytest.mark.asyncio
    async def test_message_persists_role_and_server_created_timestamp(
        self,
        db_session: AsyncSession,
        test_user: DbUser,
    ):
        """
        GIVEN: A conversation owned by a user.
        WHEN: A message is saved to that conversation.
        THEN: Its role and database-generated timestamp are persisted.
        """
        conversation = DbConversation(user_id=test_user.id)
        db_session.add(conversation)
        await db_session.flush()

        message = DbMessage(
            conversation_id=conversation.id,
            sequence_no=1,
            role=MessageRole.USER,
            content="Hello",
        )
        db_session.add(message)
        await db_session.commit()
        await db_session.refresh(message)

        assert message.role is MessageRole.USER
        assert message.created_at is not None

    @pytest.mark.asyncio
    async def test_message_rejects_duplicate_sequence_number_in_conversation(
        self,
        db_session: AsyncSession,
        test_user: DbUser,
    ):
        """
        GIVEN: A conversation with a message at sequence number one.
        WHEN: Another message is saved with the same sequence number.
        THEN: The database rejects the duplicate.
        """
        conversation = DbConversation(user_id=test_user.id)
        db_session.add(conversation)
        await db_session.flush()
        db_session.add_all(
            [
                DbMessage(
                    conversation_id=conversation.id,
                    sequence_no=1,
                    role=MessageRole.USER,
                    content="First",
                ),
                DbMessage(
                    conversation_id=conversation.id,
                    sequence_no=1,
                    role=MessageRole.ASSISTANT,
                    content="Duplicate",
                ),
            ]
        )

        with pytest.raises(IntegrityError):
            await db_session.commit()

    @pytest.mark.asyncio
    async def test_deleting_conversation_cascades_to_messages(
        self,
        db_session: AsyncSession,
        test_user: DbUser,
    ):
        """
        GIVEN: A conversation containing a message.
        WHEN: The conversation is deleted.
        THEN: Its message is removed by the database cascade.
        """
        conversation = DbConversation(user_id=test_user.id)
        db_session.add(conversation)
        await db_session.flush()
        message = DbMessage(
            conversation_id=conversation.id,
            sequence_no=1,
            role=MessageRole.USER,
            content="Hello",
        )
        db_session.add(message)
        await db_session.commit()

        await db_session.delete(conversation)
        await db_session.commit()

        result = await db_session.execute(select(DbMessage).where(DbMessage.id == message.id))
        assert result.scalar_one_or_none() is None
