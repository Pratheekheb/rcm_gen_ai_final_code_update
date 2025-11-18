from fastapi import FastAPI
from routers.rcm_router import router
import os
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(title="Hospital Insurance Portal API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow all frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ensure requests/ folder exists
os.makedirs("requests", exist_ok=True)

# include all routes
app.include_router(router)