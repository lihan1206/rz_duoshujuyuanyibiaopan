from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Any, Dict
from datetime import datetime

# Chart Schemas
class ChartBase(BaseModel):
    title: str
    type: str
    data_source_id: int
    query: str
    config: Dict[str, Any]

class ChartCreate(ChartBase):
    pass

class ChartUpdate(BaseModel):
    title: Optional[str] = None
    type: Optional[str] = None
    data_source_id: Optional[int] = None
    query: Optional[str] = None
    config: Optional[Dict[str, Any]] = None

class ChartResponse(ChartBase):
    id: int
    dashboard_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Dashboard Schemas
class DashboardBase(BaseModel):
    title: str
    description: Optional[str] = None
    layout: List[Dict[str, Any]]
    config: Dict[str, Any]
    is_public: bool = False

class DashboardCreate(DashboardBase):
    pass

class DashboardUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    layout: Optional[List[Dict[str, Any]]] = None
    config: Optional[Dict[str, Any]] = None
    is_public: Optional[bool] = None

class DashboardResponse(DashboardBase):
    id: int
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    charts: List[ChartResponse] = []

    model_config = ConfigDict(from_attributes=True)
