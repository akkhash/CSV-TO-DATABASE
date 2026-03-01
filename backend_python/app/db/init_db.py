import asyncio
import aiomysql
from app.core.config import settings
from app.db.database import engine, Base
from app.models.user import User
from app.models.dataset import Dataset

async def create_database_if_not_exists():
    try:
        from sqlalchemy.ext.asyncio import create_async_engine
        from sqlalchemy import text
        # Connect to MySQL without specifying a database
        base_engine = create_async_engine(settings.BASE_DATABASE_URL, isolation_level="AUTOCOMMIT")
        async with base_engine.begin() as conn:
            await conn.execute(text(f"CREATE DATABASE IF NOT EXISTS `{settings.DB_NAME}`;"))
            print(f"Database '{settings.DB_NAME}' created or already exists.")
        await base_engine.dispose()
    except Exception as e:
        print(f"Error creating database: {e}")
        raise e

async def init_models():
    # Provide the engine and create all tables defined in Base.metadata
    async with engine.begin() as conn:
        # await conn.run_sync(Base.metadata.drop_all) # Be careful with this in production!
        await conn.run_sync(Base.metadata.create_all)
        print("Tables initialized successfully via SQLAlchemy.")

async def init_db():
    await create_database_if_not_exists()
    await init_models()

if __name__ == "__main__":
    asyncio.run(init_db())
