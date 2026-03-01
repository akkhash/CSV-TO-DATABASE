from pydantic import BaseModel
from datetime import datetime
from typing import List, Dict, Any, Optional

class DatasetBase(BaseModel):
    name: str

class DatasetResponseData(BaseModel):
    id: int
    name: str
    table_name: str
    user_id: int
    total_records: int
    uploaded_at: datetime
    username: Optional[str] = None # Added when joining with User

class DatasetListResponse(BaseModel):
    success: bool
    data: List[DatasetResponseData]

class DatasetUploadResponseData(BaseModel):
    datasetId: int
    name: str
    records: int

class DatasetUploadResponse(BaseModel):
    success: bool
    data: DatasetUploadResponseData

class PaginationData(BaseModel):
    total: int
    page: int
    limit: int
    pages: int

class DatasetDataResponse(BaseModel):
    success: bool
    data: List[Dict[str, Any]]
    pagination: PaginationData
    
class GenericSuccessResponse(BaseModel):
    success: bool
    data: dict = {}
