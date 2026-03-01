import aiofiles
import csv
import io
import time
import math
import os
import re
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import text
from app.db.database import get_db, engine
from app.api.dependencies import get_current_user
from app.models.user import User
from app.models.dataset import Dataset
from app.schemas.dataset import (
    DatasetListResponse, DatasetUploadResponse, DatasetDataResponse, 
    GenericSuccessResponse, DatasetResponseData
)

router = APIRouter()

def determine_sql_type(value: str) -> str:
    if not value or value.strip() == '':
        return 'VARCHAR(255)'
    
    try:
        num_value = float(value)
        if num_value.is_integer():
            return 'INT'
        return 'DOUBLE'
    except ValueError:
        pass
        
    if len(value) > 255:
        return 'TEXT'
    return 'VARCHAR(255)'

def sanitize_column_name(name: str) -> str:
    name = name.strip()
    name = re.sub(r'[^a-zA-Z0-9_]', '_', name).lower()
    if not name:
        name = 'col_' + str(int(time.time() * 1000) % 10000)
        
    reserved = ['select', 'insert', 'update', 'delete', 'order', 'group', 'by', 'asc', 'desc', 'id']
    if name in reserved:
        name = name + '_val'
    return name

@router.post("/upload", response_model=DatasetUploadResponse, status_code=201)
async def upload_dataset(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Please upload a CSV file")

    original_file_name = file.filename
    user_id = current_user.id
    table_name = f"dataset_{user_id}_{int(time.time() * 1000)}"

    # Read the file content
    contents = await file.read()
    decoded = contents.decode('utf-8')
    reader = csv.DictReader(io.StringIO(decoded))
    
    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="CSV file has no headers")

    original_headers = reader.fieldnames
    headers = [sanitize_column_name(h) for h in original_headers]
    
    results = []
    column_defs = {}
    seen = set()

    for row in reader:
        processed_row = {}
        for i, key in enumerate(original_headers):
            sane_key = headers[i]
            val = row.get(key, '')
            if val == '': val = None
            processed_row[sane_key] = val
            
        row_tuple = tuple(processed_row.get(h) for h in headers)
        if row_tuple in seen:
            continue
        seen.add(row_tuple)

        if not results: # First non-duplicate row, determine types
            for sane_key, val in processed_row.items():
                column_defs[sane_key] = determine_sql_type(val if val is not None else '')
                
        results.append(processed_row)

    if not results: # Empty file
        raise HTTPException(status_code=400, detail="CSV file is empty")

    async with engine.begin() as conn:
        try:
            # 1. Create dynamic table
            create_cols = []
            for h in headers:
                ctype = column_defs.get(h, 'VARCHAR(255)')
                create_cols.append(f"`{h}` {ctype}")
            
            create_query = f"CREATE TABLE `{table_name}` (id INT AUTO_INCREMENT PRIMARY KEY, {', '.join(create_cols)});"
            await conn.execute(text(create_query))

            # 2. Insert Metadata
            new_dataset = Dataset(
                name=original_file_name,
                table_name=table_name,
                user_id=user_id,
                total_records=len(results)
            )
            db.add(new_dataset)
            await db.flush() # To get the ID
            
            dataset_id = new_dataset.id

            # 3. Batch insert data
            # SQLAlchemy async execute can take a list of dicts
            insert_placeholders = ', '.join([f":{h}" for h in headers])
            insert_query = text(f"INSERT INTO `{table_name}` ({', '.join([f'`{h}`' for h in headers])}) VALUES ({insert_placeholders})")
            
            # Using execute with a list of dictionaries for fast batch insert
            if results:
                await conn.execute(insert_query, results)

            await db.commit()

            return DatasetUploadResponse(
                success=True,
                data={
                    "datasetId": dataset_id,
                    "name": original_file_name,
                    "records": len(results)
                }
            )

        except Exception as e:
            await db.rollback()
            raise HTTPException(status_code=500, detail=f"Database error during upload: {str(e)}")


@router.get("/datasets", response_model=DatasetListResponse)
async def get_datasets(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if current_user.role == 'Admin':
        # Join with Users to get username
        query = text("""
            SELECT d.*, u.username 
            FROM Datasets d 
            JOIN Users u ON d.user_id = u.id 
            ORDER BY d.uploaded_at DESC
        """)
        params = {}
    else:
        query = text("""
            SELECT d.*, u.username 
            FROM Datasets d 
            JOIN Users u ON d.user_id = u.id 
            WHERE d.user_id = :user_id 
            ORDER BY d.uploaded_at DESC
        """)
        params = {"user_id": current_user.id}

    result = await db.execute(query, params)
    rows = result.mappings().all()
    
    datasets = [DatasetResponseData(**row) for row in rows]
    
    return DatasetListResponse(success=True, data=datasets)

@router.get("/datasets/{id}/data", response_model=DatasetDataResponse)
async def get_dataset_data(
    id: int,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=1000),
    search: str = Query('', min_length=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    dataset_result = await db.execute(select(Dataset).where(Dataset.id == id))
    dataset = dataset_result.scalars().first()

    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    if current_user.role != 'Admin' and dataset.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this dataset")

    table_name = dataset.table_name
    offset = (page - 1) * limit

    # Get column names
    col_query = text(f"SHOW COLUMNS FROM `{table_name}`")
    col_result = await db.execute(col_query)
    columns = [row[0] for row in col_result.fetchall()]
    search_cols = [c for c in columns if c != 'id']

    where_clause = ""
    params = {}

    if search and search_cols:
        clauses = [f"`{col}` LIKE :search" for col in search_cols]
        where_clause = "WHERE " + " OR ".join(clauses)
        params["search"] = f"%{search}%"

    # Get total count
    count_query = text(f"SELECT COUNT(*) as total FROM `{table_name}` {where_clause}")
    count_result = await db.execute(count_query, params)
    total = count_result.scalar()

    # Get paginated data
    data_query = text(f"SELECT * FROM `{table_name}` {where_clause} LIMIT :limit OFFSET :offset")
    data_params = {**params, "limit": limit, "offset": offset}
    data_result = await db.execute(data_query, data_params)
    data = [dict(row) for row in data_result.mappings().all()]

    return DatasetDataResponse(
        success=True,
        data=data,
        pagination={
            "total": total,
            "page": page,
            "limit": limit,
            "pages": math.ceil(total / limit) if total > 0 else 0
        }
    )

@router.delete("/datasets/{id}", response_model=GenericSuccessResponse)
async def delete_dataset(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    dataset_result = await db.execute(select(Dataset).where(Dataset.id == id))
    dataset = dataset_result.scalars().first()

    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    if current_user.role != 'Admin' and dataset.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this dataset")

    table_name = dataset.table_name

    try:
        await db.delete(dataset)
        await db.commit()
        
        async with engine.begin() as conn:
            await conn.execute(text(f"DROP TABLE IF EXISTS `{table_name}`"))
            
        return GenericSuccessResponse(success=True)
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
