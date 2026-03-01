from pydantic import BaseModel
from typing import Optional
from enum import Enum

class RoleEnum(str, Enum):
    User = 'User'
    Admin = 'Admin'

class UserCreate(BaseModel):
    username: str
    password: str
    role: Optional[RoleEnum] = RoleEnum.User

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponseData(BaseModel):
    id: int
    username: str
    role: str
    token: str

class UserResponse(BaseModel):
    success: bool
    data: UserResponseData
