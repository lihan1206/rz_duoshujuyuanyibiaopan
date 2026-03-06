from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import DataSource
from schemas.data_source import DataSourceCreate, DataSourceUpdate, DataSourceResponse, ConnectionTestRequest
from core.query_engine import QueryEngine

router = APIRouter()

@router.post("/", response_model=DataSourceResponse)
def create_data_source(ds: DataSourceCreate, db: Session = Depends(get_db)):
    db_ds = DataSource(**ds.model_dump())
    db.add(db_ds)
    db.commit()
    db.refresh(db_ds)
    return db_ds

@router.get("/", response_model=List[DataSourceResponse])
def list_data_sources(db: Session = Depends(get_db)):
    return db.query(DataSource).all()

@router.get("/{ds_id}", response_model=DataSourceResponse)
def get_data_source(ds_id: int, db: Session = Depends(get_db)):
    db_ds = db.query(DataSource).filter(DataSource.id == ds_id).first()
    if not db_ds:
        raise HTTPException(status_code=404, detail="Data source not found")
    return db_ds

@router.put("/{ds_id}", response_model=DataSourceResponse)
def update_data_source(ds_id: int, ds: DataSourceUpdate, db: Session = Depends(get_db)):
    db_ds = db.query(DataSource).filter(DataSource.id == ds_id).first()
    if not db_ds:
        raise HTTPException(status_code=404, detail="Data source not found")
    
    update_data = ds.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_ds, key, value)
    
    db.commit()
    db.refresh(db_ds)
    return db_ds

@router.delete("/{ds_id}")
def delete_data_source(ds_id: int, db: Session = Depends(get_db)):
    db_ds = db.query(DataSource).filter(DataSource.id == ds_id).first()
    if not db_ds:
        raise HTTPException(status_code=404, detail="Data source not found")
    
    db.delete(db_ds)
    db.commit()
    return {"message": "Data source deleted successfully"}

@router.post("/test-connection")
def test_connection(req: ConnectionTestRequest):
    success = QueryEngine.test_connection(req.type, req.config)
    if not success:
        return {"status": "failed", "message": "Connection test failed. Please check your configuration."}
    return {"status": "success", "message": "Connection successful!"}
