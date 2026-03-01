from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, UserResponse
from app.core.security import get_password_hash, verify_password, create_access_token

router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    # Check if user exists
    result = await db.execute(select(User).where(User.username == user_in.username))
    existing_user = result.scalars().first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    hashed_password = get_password_hash(user_in.password)
    user_role = "Admin" if user_in.role == "Admin" else "User"
    
    new_user = User(
        username=user_in.username,
        password=hashed_password,
        role=user_role
    )
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    token = create_access_token(data={"id": new_user.id, "role": new_user.role})
    
    return UserResponse(
        success=True,
        data={
            "id": new_user.id,
            "username": new_user.username,
            "role": new_user.role,
            "token": token
        }
    )

@router.post("/login", response_model=UserResponse)
async def login_user(user_in: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.username == user_in.username))
    user = result.scalars().first()
    
    if not user or not verify_password(user_in.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
        
    token = create_access_token(data={"id": user.id, "role": user.role})
    
    return UserResponse(
        success=True,
        data={
            "id": user.id,
            "username": user.username,
            "role": user.role,
            "token": token
        }
    )
