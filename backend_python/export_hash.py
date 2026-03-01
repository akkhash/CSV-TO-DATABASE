import asyncio
import base64
from app.db.database import AsyncSessionLocal
from app.models.user import User
from sqlalchemy import select

async def main():
    async with AsyncSessionLocal() as db:
        res = await db.execute(select(User))
        for u in res.scalars().all():
            print("User:", u.username)
            print("B64:", base64.b64encode(u.password.encode('utf-8')).decode('utf-8'))

asyncio.run(main())
