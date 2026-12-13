from typing import AsyncGenerator

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from _config import settings
from _utils.database import get_db
from auth.services.csrf_service import create_csrf_token
from main import app


@pytest.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """
    Creates an HTTP client configured to use the test application.

    Args:
        db_session: The database session used during the test.

    Yields:
        AsyncClient: An HTTPX asynchronous client for interacting with the FastAPI application.
    """

    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="https://test",
        headers={
            "Origin": settings.trusted_frontend_origins[0],
            "X-CSRF-Token": create_csrf_token(),
        },
    ) as client:
        yield client

    app.dependency_overrides.clear()
