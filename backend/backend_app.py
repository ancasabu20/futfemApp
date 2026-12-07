"""
FutFemLocalCup Backend API (FastAPI + MongoDB)
Implements Player, Team, Game, Place, and embedded Profile models
enforcing all tournament state-diagram constraints.
"""
import os
from typing import List, Optional
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId

app = FastAPI(title="FutFemLocalCup API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client["futfemlocalcup"]


def serialize_doc(doc: dict) -> dict:
    doc["id"] = str(doc.pop("_id"))
    return doc


# --- Embedded Profile Schemas ---
class PlayerProfile(BaseModel):
    name: str
    position: str = "Midfielder"
    avatar_url: Optional[str] = None


class TeamProfile(BaseModel):
    name: str
    motto: Optional[str] = ""


class GameProfile(BaseModel):
    title: str
    scheduled_at: Optional[str] = None


# --- Core Entity Schemas ---
class PlayerCreate(BaseModel):
    username: str
    email: str
    password: str
    time: int = 0
    profile: PlayerProfile


class PlayerLogin(BaseModel):
    email: str
    password: str


class TimeUpdate(BaseModel):
    time: int


class TeamCreate(BaseModel):
    creator_id: str
    profile: TeamProfile


class JoinRequest(BaseModel):
    player_id: str


class GameCreate(BaseModel):
    creator_id: str
    place_id: str
    team_id: str
    profile: GameProfile


class PlaceCreate(BaseModel):
    name: str
    location: str
    is_occupied: bool = False


# --- Auth & Player Endpoints ---
@app.post("/api/players/register")
async def register_player(payload: PlayerCreate):
    existing = await db.players.find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    doc = payload.model_dump()
    doc["created_at"] = datetime.utcnow().isoformat()
    res = await db.players.insert_one(doc)
    created = await db.players.find_one({"_id": res.inserted_id})
    created.pop("password", None)
    return serialize_doc(created)


@app.post("/api/players/login")
async def login_player(payload: PlayerLogin):
    player = await db.players.find_one({"email": payload.email, "password": payload.password})
    if not player:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    player.pop("password", None)
    return serialize_doc(player)


@app.patch("/api/players/{player_id}/time")
async def update_player_time(player_id: str, payload: TimeUpdate):
    await db.players.update_one({"_id": ObjectId(player_id)}, {"$set": {"time": payload.time}})
    updated = await db.players.find_one({"_id": ObjectId(player_id)})
    if not updated:
        raise HTTPException(status_code=404, detail="Player not found")
    updated.pop("password", None)
    return serialize_doc(updated)


# --- Team Endpoints (Rule: Player Time <= 0, Team Player > 1) ---
@app.get("/api/teams")
async def list_teams():
    teams = await db.teams.find().to_list(100)
    return [serialize_doc(t) for t in teams]


@app.post("/api/teams")
async def create_team(payload: TeamCreate):
    player = await db.players.find_one({"_id": ObjectId(payload.creator_id)})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    if player.get("time", 0) > 0:
        raise HTTPException(status_code=403, detail="Rule violation: Player Time must be <= 0")

    doc = {
        "creator_id": payload.creator_id,
        "player_ids": [payload.creator_id],
        "profile": payload.profile.model_dump(),
    }
    res = await db.teams.insert_one(doc)
    created = await db.teams.find_one({"_id": res.inserted_id})
    return serialize_doc(created)


@app.post("/api/teams/{team_id}/join")
async def join_team(team_id: str, payload: JoinRequest):
    player = await db.players.find_one({"_id": ObjectId(payload.player_id)})
    if not player or player.get("time", 0) > 0:
        raise HTTPException(status_code=403, detail="Rule violation: Player Time must be <= 0")

    team = await db.teams.find_one({"_id": ObjectId(team_id)})
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    if payload.player_id not in team["player_ids"]:
        await db.teams.update_one(
            {"_id": ObjectId(team_id)},
            {"$push": {"player_ids": payload.player_id}},
        )
    updated = await db.teams.find_one({"_id": ObjectId(team_id)})
    return serialize_doc(updated)


# --- Place Endpoints (Rule: 1 Game per Place) ---
@app.get("/api/places")
async def list_places():
    places = await db.places.find().to_list(100)
    return [serialize_doc(p) for p in places]


@app.post("/api/places")
async def create_place(payload: PlaceCreate):
    doc = payload.model_dump()
    res = await db.places.insert_one(doc)
    created = await db.places.find_one({"_id": res.inserted_id})
    return serialize_doc(created)


# --- Game Endpoints (Rule: Team Player > 1, Game Times 2, Place 1 Game) ---
@app.get("/api/games")
async def list_games():
    games = await db.games.find().to_list(100)
    return [serialize_doc(g) for g in games]


@app.post("/api/games")
async def create_game(payload: GameCreate):
    player = await db.players.find_one({"_id": ObjectId(payload.creator_id)})
    if not player or player.get("time", 0) > 0:
        raise HTTPException(status_code=403, detail="Rule violation: Player Time must be <= 0")

    team = await db.teams.find_one({"_id": ObjectId(payload.team_id)})
    if not team or len(team.get("player_ids", [])) <= 1:
        raise HTTPException(status_code=400, detail="Rule violation: Team must have > 1 player")

    place = await db.places.find_one({"_id": ObjectId(payload.place_id)})
    if not place or place.get("is_occupied"):
        raise HTTPException(status_code=400, detail="Rule violation: Place already hosts 1 Game")

    doc = {
        "creator_id": payload.creator_id,
        "place_id": payload.place_id,
        "team_ids": [payload.team_id],
        "player_ids": [payload.creator_id],
        "times": 1,
        "profile": payload.profile.model_dump(),
    }
    res = await db.games.insert_one(doc)
    await db.places.update_one({"_id": ObjectId(payload.place_id)}, {"$set": {"is_occupied": True}})
    created = await db.games.find_one({"_id": res.inserted_id})
    return serialize_doc(created)


@app.post("/api/games/{game_id}/join")
async def join_game(game_id: str, payload: JoinRequest):
    player = await db.players.find_one({"_id": ObjectId(payload.player_id)})
    if not player or player.get("time", 0) > 0:
        raise HTTPException(status_code=403, detail="Rule violation: Player Time must be <= 0")

    game = await db.games.find_one({"_id": ObjectId(game_id)})
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    if game.get("times", 1) >= 2:
        raise HTTPException(status_code=400, detail="Rule violation: Game already reached Times = 2")

    await db.games.update_one(
        {"_id": ObjectId(game_id)},
        {"$inc": {"times": 1}, "$addToSet": {"player_ids": payload.player_id}},
    )
    updated = await db.games.find_one({"_id": ObjectId(game_id)})
    return serialize_doc(updated)
