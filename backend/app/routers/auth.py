from fastapi import APIRouter, Depends, HTTPException, Response, Request
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
from ..db import get_db
from ..models import User, RefreshToken
from ..core.security import hash_password, verify_password, create_access_token, get_auth_user
from ..core.config import settings

router = APIRouter()

@router.get("/test")
def test_auth():
    """Simple test endpoint without database dependency"""
    return {"status": "ok", "message": "Auth router working"}

class SignupRequest(BaseModel):
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    plan: str

@router.post("/signup", response_model=UserResponse, status_code=201)
def signup(request: SignupRequest, response: Response, db: Session = Depends(get_db)):
    try:
        # Check if user exists
        existing_user = db.query(User).filter(User.email == request.email).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Create new user
        hashed_pw = hash_password(request.password)
        user = User(
            email=request.email,
            password_hash=hashed_pw,
            plan="free"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
        # Auto-login the user after signup
        token = create_access_token(
            {"sub": str(user.id), "email": user.email, "plan": user.plan},
            settings.JWT_EXPIRES_MIN
        )
        
        # Set HTTP-only cookie
        response.set_cookie(
            key="airsense_access",
            value=token,
            httponly=True,
            secure=False,  # Set to True in production with HTTPS
            samesite="lax",
            domain=settings.COOKIE_DOMAIN,
            path="/",
            max_age=settings.JWT_EXPIRES_MIN * 60
        )
        
        return UserResponse(id=user.id, email=user.email, plan=user.plan)
    except HTTPException:
        raise
