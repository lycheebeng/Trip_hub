from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.db import DEFAULT_USER_ID
from app.models.trip import Trip


def get_owned_trip(db: Session, trip_id: int) -> Trip:
    """The one place that decides who may see a trip; auth will replace DEFAULT_USER_ID here."""
    trip = db.get(Trip, trip_id)
    if trip is None or trip.user_id != DEFAULT_USER_ID:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Trip not found")
    return trip
