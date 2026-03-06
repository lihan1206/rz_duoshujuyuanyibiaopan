import sys
import os
import time

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import models
from database import engine
from api import data_sources, dashboards
from seed import seed_db

# Create database tables with retry logic
def init_db():
    max_retries = 10
    for i in range(max_retries):
        try:
            models.Base.metadata.create_all(bind=engine)
            print("Database tables created successfully!")
            seed_db()
            return
        except Exception as e:
            print(f"Error connecting to DB (attempt {i+1}/{max_retries}): {e}")
            time.sleep(5)
    print("Could not connect to database after several attempts.")

init_db()

app = FastAPI(title="Multi-source Dashboard API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to the Multi-source Dashboard API", "status": "online"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

app.include_router(data_sources.router, prefix="/api/v1/data-sources", tags=["data-sources"])
app.include_router(dashboards.router, prefix="/api/v1/dashboards", tags=["dashboards"])
