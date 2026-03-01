from sqlalchemy import Column, Integer, String, Enum, DateTime, func
from app.db.database import Base

class User(Base):
    __tablename__ = "Users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(255), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(Enum('User', 'Admin'), default='User')
    created_at = Column(DateTime(timezone=True), server_default=func.now())
