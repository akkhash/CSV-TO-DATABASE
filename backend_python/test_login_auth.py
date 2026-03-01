import asyncio
from app.api.auth import login_user
from app.schemas.user import UserLogin
from app.db.database import AsyncSessionLocal

async def test_login():
    async with AsyncSessionLocal() as db:
        try:
            user_in = UserLogin(username="testuser", password="testpassword")
            await login_user(user_in, db)
        except Exception as e:
            import traceback
            traceback.print_exc()

asyncio.run(test_login())
