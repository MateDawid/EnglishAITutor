from typing import AsyncGenerator

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from auth.models import DbUser
from auth.services.current_user_service import get_current_user_from_db
from main import app
from tests.__test_utils.factories.user import UserFactory


@pytest.fixture
async def test_user(db_session: AsyncSession) -> DbUser:
    """
    Creates a test user in the database.

    Args:
        db_session: The database session used during the test.

    Returns:
        DbUser: The created test user.
    """
    UserFactory._meta.sqlalchemy_session = db_session
    user = UserFactory.build(email="test@example.com")
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    return user


@pytest.fixture
async def authenticated_client(
    client: AsyncClient,
    test_user: DbUser,
) -> AsyncGenerator[AsyncClient, None]:
    """
    Creates an authenticated HTTP client for testing.

    Args:
        client: The base test HTTP client.
        test_user: The test user to authenticate as.

    Yields:
        AsyncClient: An authenticated HTTP client.
    """

    async def override_get_current_user():
        return test_user

    app.dependency_overrides[get_current_user_from_db] = override_get_current_user
    yield client
    app.dependency_overrides.pop(get_current_user_from_db, None)
