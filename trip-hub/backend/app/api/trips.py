from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api import get_owned_trip
from app.db import DEFAULT_USER_ID, get_db
from app.deps import get_geocoder
from app.models.trip import Trip
from app.providers.nominatim import GeocodeError, Geocoder
from app.schemas.trip import CountryBounds, TripCreate, TripRead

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


@router.get("/{trip_id}/country-bounds", response_model=CountryBounds)
async def country_bounds(
    trip_id: int, db: DbSession, geocoder: Annotated[Geocoder, Depends(get_geocoder)]
) -> CountryBounds:
    """Box for the map to frame before any place is located; looked up by the trip's country."""
    trip = get_owned_trip(db, trip_id)
    if not trip.region:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Trip has no country")
    try:
        results = await geocoder.search(trip.region)
    except GeocodeError as err:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Geocoder unavailable") from err
    box = next((r.bbox for r in results if r.bbox), None)
    if box is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Country not found")
    return CountryBounds(south=box[0], north=box[1], west=box[2], east=box[3])


@router.delete("/{trip_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_trip(trip_id: int, db: DbSession) -> Response:
    db.delete(get_owned_trip(db, trip_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
