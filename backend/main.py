
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm

from security.auth import (
    authenticate_user,
    create_access_token,
    get_current_user,
    require_role,
)

app = FastAPI(
    title="CampusAI API",
    description="Intelligent College Assistant for KLS GIT, Belagavi",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)





@app.get("/")
def home():
    return {
        "message": "Welcome to CampusAI API",
        "college": "KLS Gogte Institute of Technology",
        "location": "Belagavi, Karnataka",
        "status": "running",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CampusAI Backend",
    }



@app.post("/api/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = authenticate_user(
        form_data.username,
        form_data.password,
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password",
        )

    return {
        "access_token": create_access_token(user),
        "token_type": "bearer",
        "user": {
            "email": user["email"],
            "name": user["name"],
            "role": user["role"],
        },
    }


@app.get("/api/auth/me")
def my_profile(user: dict = Depends(get_current_user)):
    return user


@app.get("/api/student/dashboard")
def student_dashboard(
    user: dict = Depends(require_role("Student")),
):
    return {
        "message": "Student dashboard access granted",
        "user": user,
        "features": [
            "AI Assistant",
            "Placement Assistance",
            "Announcements",
            "Events",
            "Campus Navigator",
            "Documents",
        ],
    }


@app.get("/api/admin/dashboard")
def admin_dashboard(
    user: dict = Depends(require_role("Admin")),
):
    return {
        "message": "Admin dashboard access granted",
        "user": user,
        "features": [
            "Manage Announcements",
            "Manage Events",
            "Placement Management",
            "Manage Documents",
        ],
    }


@app.get("/api/placement")
def placement_info():
    return {
        "message": "CampusAI Placement Assistance",
        "status": "development",
        "notice": (
            "Placement information will be connected to verified "
            "college sources in a later step."
        ),
        "sections": [
            "Placement announcements",
            "Company eligibility",
            "Recruitment schedules",
            "Interview preparation",
            "Resume guidance",
        ],
    }
