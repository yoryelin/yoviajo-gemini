"""
Rutas de autenticación: registro y login.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, UserLogin, Token
from app import auth

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    """
    Registro de nuevo usuario.
    """
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(
            status_code=400, 
            detail="El email ya está registrado"
        )

    hashed_pwd = auth.get_password_hash(user.password)
    new_user = User(
        email=user.email, 
        name=user.name, 
        hashed_password=hashed_pwd
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.post("/login", response_model=Token)
def login(user_credentials: UserLogin, db: Session = Depends(get_db)):
    """
    Login de usuario existente. Devuelve token JWT.
    """
    user = db.query(User).filter(User.email == user_credentials.email).first()

    if not user or not auth.verify_password(
        user_credentials.password, 
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Credenciales incorrectas"
        )

    access_token = auth.create_access_token(
        data={"sub": user.email, "id": user.id}
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "user": user
    }

