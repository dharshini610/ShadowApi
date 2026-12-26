from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI

from app.routers.monitors import router as monitors_router
from app.database.mongodb import (
    create_mongo_client,
    get_database
)


@asynccontextmanager
async def lifespan(app: FastAPI):

    client = create_mongo_client()

    try:
        client.admin.command("ping")

        app.state.mongodb_client = client
        app.state.database = get_database(client)

        print("MongoDB connected successfully")

        yield

    finally:
        client.close()
        print("MongoDB connection closed")


app = FastAPI(
    title="ShadowAPI",
    description="Intelligent API Monitoring Platform",
    version="0.1.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"]
)
app.include_router(monitors_router)


@app.get("/")
def root():
    return {
        "application": "ShadowAPI",
        "message": "Welcome to ShadowAPI",
        "version": "0.1.0"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ShadowAPI Backend"
    }