from pydantic import BaseModel, ConfigDict
from typing import Optional, Any, Dict
from datetime import datetime

class DataSourceBase(BaseModel):
    name: str
    type: str # mysql, postgres, mongodb, redis, api
    config: Dict[str, Any]
    status: Optional[str] = "active"

class DataSourceCreate(DataSourceBase):
    pass

class DataSourceUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    config: Optional[Dict[str, Any]] = None
    status: Optional[str] = None

class DataSourceResponse(DataSourceBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class ConnectionTestRequest(BaseModel):
    type: str
    config: Dict[str, Any]
