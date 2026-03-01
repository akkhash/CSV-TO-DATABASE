import asyncio
import sys
from app.db.database import AsyncSessionLocal
from app.models.user import User
from sqlalchemy import select

async def main():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User))
        users = result.scalars().all()
        for u in users:
            print(f"ID: {u.id}, User: {u.username}, PasswordLen: {len(u.password)}, Password: {u.password}")

if __name__ == "__main__":
    asyncio.run(main())
