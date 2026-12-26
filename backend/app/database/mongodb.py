from pymongo import MongoClient
from app.core.config import settings


def create_mongo_client():
    return MongoClient(
        settings.mongodb_uri,
        serverSelectionTimeoutMS=5000
    )


def get_database(client):
    return client[settings.mongodb_database]