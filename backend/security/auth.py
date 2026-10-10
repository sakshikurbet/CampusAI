
import os
from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

SECRET_KEY = os.getenv(
    "CAMPUSAI_SECRET_KEY",
    "local-development-only-change-before-deployment",
)
ALGORITHM = "HS256"
TOKEN_EXPIRE_MINUTES = 30

password_hash = PasswordHash.recommended()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

# TEMPORARY local demo users. Replace with MongoDB-backed users later.
USERS = {
    "admin@campusai.local": {
        "email": "admin@campusai.local",
        "name": "CampusAI Admin",
        "role": "Admin",
        "hashed_password": password_hash.hash("AdminDemo123!"),
    },
    "student@campusai.local": {
        "email": "student@campusai.local",
        "name": "CampusAI Student",
        "role": "Student",
        "hashed_password": password_hash.hash("StudentDemo123!"),
    },
}


def authenticate_user(email: str, password: str):
    user = USERS.get(email.lower().strip())

    if not user:
        return None

    if not password_hash.verify(password, user["hashed_password"]):
        return None

    return user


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

    user = USERS.get(email) if email else None

    if not user or user["role"] != role:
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
