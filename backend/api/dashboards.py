from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Dashboard, Chart, DataSource
from schemas.dashboard import DashboardCreate, DashboardUpdate, DashboardResponse, ChartCreate, ChartUpdate, ChartResponse
from core.query_engine import QueryEngine

router = APIRouter()

# Dashboard CRUD
@router.post("/", response_model=DashboardResponse)
def create_dashboard(db_dashboard: DashboardCreate, db: Session = Depends(get_db)):
    # In a real app, get user_id from token
    db_obj = Dashboard(**db_dashboard.model_dump(), created_by=1)
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.get("/", response_model=List[DashboardResponse])
def list_dashboards(db: Session = Depends(get_db)):
    return db.query(Dashboard).all()

@router.get("/{id}", response_model=DashboardResponse)
def get_dashboard(id: int, db: Session = Depends(get_db)):
    db_obj = db.query(Dashboard).filter(Dashboard.id == id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Dashboard not found")
    return db_obj

@router.put("/{id}", response_model=DashboardResponse)
def update_dashboard(id: int, db_dashboard: DashboardUpdate, db: Session = Depends(get_db)):
    db_obj = db.query(Dashboard).filter(Dashboard.id == id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Dashboard not found")
    
    update_data = db_dashboard.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_obj, key, value)
    
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.delete("/{id}")
def delete_dashboard(id: int, db: Session = Depends(get_db)):
    db_obj = db.query(Dashboard).filter(Dashboard.id == id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Dashboard not found")
    
    db.delete(db_obj)
    db.commit()
    return {"message": "Dashboard deleted successfully"}

# Chart CRUD
@router.post("/{dashboard_id}/charts", response_model=ChartResponse)
def create_chart(dashboard_id: int, db_chart: ChartCreate, db: Session = Depends(get_db)):
    db_obj = Chart(**db_chart.model_dump(), dashboard_id=dashboard_id)
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj


@router.put("/charts/{chart_id}", response_model=ChartResponse)
def update_chart(chart_id: int, db_chart: ChartUpdate, db: Session = Depends(get_db)):
    db_obj = db.query(Chart).filter(Chart.id == chart_id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Chart not found")

    update_data = db_chart.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_obj, key, value)

    db.commit()
    db.refresh(db_obj)
    return db_obj


@router.delete("/charts/{chart_id}")
def delete_chart(chart_id: int, db: Session = Depends(get_db)):
    db_obj = db.query(Chart).filter(Chart.id == chart_id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Chart not found")

    db.delete(db_obj)
    db.commit()
    return {"message": "Chart deleted successfully"}

@router.get("/charts/{chart_id}/data")
def get_chart_data(chart_id: int, db: Session = Depends(get_db)):
    db_chart = db.query(Chart).filter(Chart.id == chart_id).first()
    if not db_chart:
        raise HTTPException(status_code=404, detail="Chart not found")
    
    db_ds = db.query(DataSource).filter(DataSource.id == db_chart.data_source_id).first()
    if not db_ds:
        raise HTTPException(status_code=404, detail="Data source not found")
    
    try:
        data = QueryEngine.execute_query(db_ds.type, db_ds.config, db_chart.query)
        return {"data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
