import os
from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

from database import db

SECRET_KEY = os.getenv("CAMPUSAI_SECRET_KEY")

if not SECRET_KEY:
    raise RuntimeError("CAMPUSAI_SECRET_KEY is missing from backend/.env")

ALGORITHM = "HS256"
TOKEN_EXPIRE_MINUTES = 30

password_hash = PasswordHash.recommended()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

users_collection = db["users"]


def authenticate_user(email: str, password: str):
    email = email.lower().strip()
    user = users_collection.find_one({"email": email})

    if not user:
        return None

    if not password_hash.verify(password, user["hashed_password"]):
        return None

    return {
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
    }


def create_access_token(user: dict) -> str:
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": user["email"],
        "role": user["role"],
        "exp": expires_at,
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(token: str = Depends(oauth2_scheme)):
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired login token",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )
        email = payload.get("sub")
        role = payload.get("role")
    except jwt.InvalidTokenError:
        raise unauthorized

    user = users_collection.find_one({"email": email}) if email else None

    if not user or user.get("role") != role:
        raise unauthorized

    return {
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
    }


def require_role(required_role: str):
    def role_checker(user: dict = Depends(get_current_user)):
        if user["role"] != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to access this resource",
            )
        return user

    return role_checker