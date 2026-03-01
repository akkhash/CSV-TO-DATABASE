import asyncio
from app.db.database import AsyncSessionLocal
from app.models.user import User
from sqlalchemy import select

async def get_users():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User))
        for u in result.scalars().all():
            print(f"User: {u.username}, pass_len: {len(u.password)} type: {type(u.password)} hash: {u.password}")

asyncio.run(get_users())
