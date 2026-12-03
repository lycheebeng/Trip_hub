"""Transport options between consecutive stops: routed legs plus a rule-based recommendation."""

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

from pydantic import BaseModel

from app.lib.fx import UnknownCurrency, convert

GRAB_FARES_PATH = Path(__file__).resolve().parent.parent / "data" / "grab_fares.json"
from app.providers.ors import PROFILES, Profile, Router

MODE_BY_PROFILE: dict[Profile, str] = {
    "driving-car": "drive",
    "foot-walking": "walk",
    "cycling-regular": "cycle",
}
# Rough planning constants, not quotes. Costs are in USD.
DRIVE_COST_PER_KM = 0.15
TRANSIT_BASE_COST = 1.5
TRANSIT_COST_PER_KM = 0.10
TRANSIT_SLOWDOWN = 1.6
TRANSIT_WAIT_S = 600
WALK_MAX_S = 20 * 60
CYCLE_MAX_S = 30 * 60
CYCLE_MAX_M = 8_000


class TransportOption(BaseModel):
    mode: str
    distance_m: float
    duration_s: float
    cost: float
    cost_high: float | None = None  # set only for fare ranges
    currency: str = "USD"
    approximate: bool = False


class Leg(BaseModel):
    from_place_id: int
    to_place_id: int
    options: list[TransportOption]
    recommended: str | None
    rationale: str


def recommend(options: list[TransportOption]) -> tuple[str | None, str]:
    by_mode = {o.mode: o for o in options}
    walk, cycle = by_mode.get("walk"), by_mode.get("cycle")
    drive, transit = by_mode.get("drive"), by_mode.get("transit")
    if walk and walk.duration_s <= WALK_MAX_S:
        return "walk", f"Short walk (about {round(walk.duration_s / 60)} min), free."
    if cycle and cycle.duration_s <= CYCLE_MAX_S and cycle.distance_m <= CYCLE_MAX_M:
        return "cycle", f"Cycling takes about {round(cycle.duration_s / 60)} min and is free."
    if transit and drive and transit.duration_s <= drive.duration_s * 1.3 + TRANSIT_WAIT_S:
        return "transit", "Transit is cheaper than driving with a similar travel time (estimate)."
    if drive:
        return (
            "drive",
            f"Too far to walk or cycle comfortably; about {round(drive.duration_s / 60)} min by car.",
        )
    return None, "No route found between these stops."


def _estimate_transit(drive: TransportOption) -> TransportOption:
    km = drive.distance_m / 1000
    return TransportOption(
        mode="transit",
        distance_m=drive.distance_m,
        duration_s=drive.duration_s * TRANSIT_SLOWDOWN + TRANSIT_WAIT_S,
        cost=round(TRANSIT_BASE_COST + TRANSIT_COST_PER_KM * km, 2),
        approximate=True,
    )


async def build_leg(
    router: Router,
    from_id: int,
    to_id: int,
    origin: tuple[float, float],
    dest: tuple[float, float],
    currency: str = "USD",
    country: str | None = None,
) -> Leg:
    options: list[TransportOption] = []
    for profile in PROFILES:
        result = await router.route(profile, origin, dest)
        if result is None:
            continue
        mode = MODE_BY_PROFILE[profile]
        cost = round(result.distance_m / 1000 * DRIVE_COST_PER_KM, 2) if mode == "drive" else 0.0
        options.append(
            TransportOption(
                mode=mode,
                distance_m=round(result.distance_m),
                duration_s=round(result.duration_s),
                cost=cost,
                approximate=result.approximate,
            )
        )
    drive = next((o for o in options if o.mode == "drive"), None)
    if drive:
        # ORS has no transit profile in the free tier, so transit is derived from the drive leg.
        options.append(_estimate_transit(drive))
    recommended, rationale = recommend(options)
    # recommend() only weighs walk, cycle, transit and drive, so a fare estimate is never chosen.
    grab = _estimate_grab(drive, country) if drive else None
    if grab:
        options.append(grab)
    return Leg(
        from_place_id=from_id,
        to_place_id=to_id,
        options=[_in_currency(o, currency) for o in options],
        recommended=recommended,
        rationale=rationale,
    )


@lru_cache
def _grab_fares() -> dict[str, dict[str, Any]]:
    data = json.loads(GRAB_FARES_PATH.read_text(encoding="utf-8"))
    return {name.lower(): fare for name, fare in data["countries"].items()}


def _estimate_grab(drive: TransportOption, country: str | None) -> TransportOption | None:
    fare = _grab_fares().get((country or "").strip().lower())
    if fare is None:
        return None
    km, minutes = drive.distance_m / 1000, drive.duration_s / 60
    low, high = (
        max(
            fare["minimum"], fare["base"][i] + fare["per_km"][i] * km + fare["per_min"][i] * minutes
        )
        for i in (0, 1)
    )
    return TransportOption(
        mode="grab",
        distance_m=drive.distance_m,
        duration_s=drive.duration_s,
        cost=round(low, 2),
        cost_high=round(high, 2),
        currency=fare["currency"],
        approximate=True,
    )


def _in_currency(option: TransportOption, currency: str) -> TransportOption:
    try:
        return _converted(option, currency)
    except UnknownCurrency:
        # A currency without a static rate falls back to USD; the option says which it is.
        return _converted(option, "USD")


def _converted(option: TransportOption, currency: str) -> TransportOption:
    if option.currency == currency.upper():
        return option

    def to(amount: float) -> float:
        return round(convert(amount, option.currency, currency), 2)

    high = None if option.cost_high is None else to(option.cost_high)
    return option.model_copy(
        update={"cost": to(option.cost), "cost_high": high, "currency": currency.upper()}
    )
