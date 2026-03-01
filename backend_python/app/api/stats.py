from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.db.database import get_db
from app.api.dependencies import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=dict)
async def get_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stats = {
        "totalUploads": 0,
        "totalRecords": 0,
        "recentUploads": []
    }

    try:
        # Construct queries based on role
        if current_user.role == "Admin":
            count_uploads_query = text("SELECT COUNT(*) FROM Datasets")
            sum_records_query = text("SELECT SUM(total_records) FROM Datasets")
            recent_query = text("SELECT name, uploaded_at as date FROM Datasets ORDER BY uploaded_at DESC LIMIT 5")
            
            users_query = text("SELECT COUNT(*) FROM Users")
            users_res = await db.execute(users_query)
            stats["totalUsers"] = users_res.scalar() or 0
            count_params = {}
        else:
            count_uploads_query = text("SELECT COUNT(*) FROM Datasets WHERE user_id = :user_id")
            sum_records_query = text("SELECT SUM(total_records) FROM Datasets WHERE user_id = :user_id")
            recent_query = text("SELECT name, uploaded_at as date FROM Datasets WHERE user_id = :user_id ORDER BY uploaded_at DESC LIMIT 5")
            count_params = {"user_id": current_user.id}

        # Execute total uploads
        uploads_res = await db.execute(count_uploads_query, count_params)
        stats["totalUploads"] = uploads_res.scalar() or 0

        # Execute total records
        records_res = await db.execute(sum_records_query, count_params)
        stats["totalRecords"] = int(records_res.scalar() or 0)

        # Execute recent uploads
        recent_res = await db.execute(recent_query, count_params)
        recent_rows = recent_res.fetchall()
        
        stats["recentUploads"] = [
            {"name": row[0], "date": row[1]} for row in recent_rows
        ]

        return {"success": True, "data": stats}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
