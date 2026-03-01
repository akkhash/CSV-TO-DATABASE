import os
from dotenv import load_dotenv
import urllib.parse

load_dotenv()

class Settings:
    DB_HOST: str = os.getenv("DB_HOST", "127.0.0.1")
    DB_USER: str = os.getenv("DB_USER", "root")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "")
    DB_NAME: str = os.getenv("DB_NAME", "csv_loader_db")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "supersecretkey")
    PORT: int = int(os.getenv("PORT", "5000"))
    
    # SQLAlchemy database URL
    @property
    def DATABASE_URL(self) -> str:
        encoded_password = urllib.parse.quote_plus(self.DB_PASSWORD)
        return f"mysql+aiomysql://{self.DB_USER}:{encoded_password}@{self.DB_HOST}/{self.DB_NAME}"
    
    @property
    def BASE_DATABASE_URL(self) -> str:
        # Used for creating the DB initially
        encoded_password = urllib.parse.quote_plus(self.DB_PASSWORD)
        return f"mysql+aiomysql://{self.DB_USER}:{encoded_password}@{self.DB_HOST}/"

settings = Settings()
