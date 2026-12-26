from bson import ObjectId
from fastapi import APIRouter, Request, status, HTTPException
from pymongo import ReturnDocument
from app.schemas.monitor import MonitorCreate, MonitorResponse
from fastapi import Response


router = APIRouter(
    prefix="/api/v1/monitors",
    tags=["Monitors"]
)


# ==========================================
# 1. VALIDATE API CONFIGURATION
# ==========================================

@router.post("/validate")
def validate_monitor(monitor: MonitorCreate):

    return {
        "message": "API configuration is valid",
        "data": monitor.model_dump(mode="json")
    }


# ==========================================
# 2. CREATE API MONITOR
# ==========================================

@router.post(
    "",
    response_model=MonitorResponse,
    status_code=status.HTTP_201_CREATED
)
def create_monitor(monitor: MonitorCreate, request: Request):

    database = request.app.state.database

    collection = database["monitors"]

    document = {
        "name": monitor.name,
        "url": str(monitor.url),
        "status": "Pending"
    }

    result = collection.insert_one(document)

    return {
        "id": str(result.inserted_id),
        "name": document["name"],
        "url": document["url"],
        "status": document["status"]
    }


# ==========================================
# 3. RETRIEVE ALL API MONITORS
# ==========================================

@router.get(
    "",
    response_model=list[MonitorResponse]
)
def get_monitors(request: Request):

    database = request.app.state.database

    collection = database["monitors"]

    documents = collection.find()

    monitors = []

    for document in documents:

        monitors.append({
            "id": str(document["_id"]),
            "name": document["name"],
            "url": document["url"],
            "status": document["status"]
        })

    return monitors


# ==========================================
# 4. RETRIEVE API MONITOR BY ID
# ==========================================

@router.get(
    "/{monitor_id}",
    response_model=MonitorResponse
)
def get_monitor(monitor_id: str, request: Request):

    # Validate MongoDB ObjectId
    if not ObjectId.is_valid(monitor_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid monitor ID"
        )

    database = request.app.state.database

    collection = database["monitors"]

    # Find the requested document
    document = collection.find_one({
        "_id": ObjectId(monitor_id)
    })

    # Check whether the monitor exists
    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API monitor not found"
        )

    return {
        "id": str(document["_id"]),
        "name": document["name"],
        "url": document["url"],
        "status": document["status"]
    }

# ==========================================
# 5. UPDATE API MONITOR
# ==========================================

@router.put(
    "/{monitor_id}",
    response_model=MonitorResponse
)
def update_monitor(
    monitor_id: str,
    monitor: MonitorCreate,
    request: Request
):

    # Validate MongoDB ObjectId
    if not ObjectId.is_valid(monitor_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid monitor ID"
        )

    database = request.app.state.database

    collection = database["monitors"]

    new_url = str(monitor.url)

    # Update the existing document
    updated_document = collection.find_one_and_update(
        {"_id": ObjectId(monitor_id)},
        [
            {
                "$set": {
                    "name": {"$literal": monitor.name},
                    "url": {"$literal": new_url},
                    "status": {
                        "$cond": [
                            {
                                "$ne": [
                                    "$url",
                                    {"$literal": new_url}
                                ]
                            },
                            "Pending",
                            "$status"
                        ]
                    }
                }
            }
        ],
        return_document=ReturnDocument.AFTER
    )

    # Check whether the monitor exists
    if updated_document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API monitor not found"
        )

    return {
        "id": str(updated_document["_id"]),
        "name": updated_document["name"],
        "url": updated_document["url"],
        "status": updated_document["status"]
    }
# ==========================================
# 6. DELETE API MONITOR
# ==========================================

@router.delete(
    "/{monitor_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_monitor(monitor_id: str, request: Request):

    # Validate MongoDB ObjectId
    if not ObjectId.is_valid(monitor_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid monitor ID"
        )

    database = request.app.state.database

    collection = database["monitors"]

    # Delete the requested document
    result = collection.delete_one({
        "_id": ObjectId(monitor_id)
    })

    # Check whether the document existed
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API monitor not found"
        )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )