"""Authentication service for user management and JWT tokens."""

import logging
from typing import Optional, Dict
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import UserCreate
from app.utils.security import get_password_hash, verify_password, create_access_token

logger = logging.getLogger(__name__)


class AuthService:
    """Service for authentication operations."""

    def authenticate_user(self, db: Session, username: str, password: str) -> Optional[Dict]:
        """Authenticate user and return JWT token."""
        user = db.query(User).filter(User.username == username).first()
        if not user or not verify_password(password, user.hashed_password):
            return None

        token = create_access_token(
            data={"sub": user.username, "user_id": user.id, "role": user.role}
        )
        return {
            "access_token": token,
            "token_type": "bearer",
            "username": user.username,
            "user_id": user.id,
            "role": user.role,
        }

    def create_user(self, db: Session, user_data: UserCreate) -> User:
        """Create a new user."""
        user = User(
            username=user_data.username,
            email=user_data.email,
            full_name=user_data.full_name,
            hashed_password=get_password_hash(user_data.password),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        logger.info(f"User created: {user.username}")
        return user

    def get_user_by_username(self, db: Session, username: str) -> Optional[User]:
        """Get user by username."""
        return db.query(User).filter(User.username == username).first()
