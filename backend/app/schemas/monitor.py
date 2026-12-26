import re
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    HttpUrl,
    ConfigDict,
    field_validator
)


class MonitorResponse(BaseModel):

    id: str
    name: str
    url: HttpUrl

    status: Literal[
        "Online",
        "Offline",
        "Pending"
    ]

class MonitorCreate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    name: str = Field(
        min_length=3,
        max_length=100
    )

    url: HttpUrl

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value):

        if not isinstance(value, str):
            raise ValueError("API name must be a string")

        value = value.strip()

        if not value:
            raise ValueError("API name cannot be empty")

        url_pattern = (
            r"https?://|www\.|"
            r"[a-z0-9-]+\.[a-z]{2,}(?:[/:?#\s]|$)"
        )

        if re.search(url_pattern, value, re.IGNORECASE):
            raise ValueError("API name must not contain a URL")

        return value