from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api import get_owned_trip
from app.db import DEFAULT_USER_ID, get_db
from app.models.trip import Trip
from app.schemas.trip import TripCreate, TripRead

router = APIRouter(prefix="/trips", tags=["trips"])

DbSession = Annotated[Session, Depends(get_db)]


@router.post("", response_model=TripRead, status_code=status.HTTP_201_CREATED)
def create_trip(payload: TripCreate, db: DbSession) -> Trip:
    trip = Trip(user_id=DEFAULT_USER_ID, **payload.model_dump())
    db.add(trip)
    db.commit()
    return trip


@router.get("", response_model=list[TripRead])
def list_trips(db: DbSession) -> list[Trip]:
    query = select(Trip).where(Trip.user_id == DEFAULT_USER_ID).order_by(Trip.id.desc())
    return list(db.scalars(query))


@router.delete("/{trip_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_trip(trip_id: int, db: DbSession) -> Response:
    db.delete(get_owned_trip(db, trip_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
