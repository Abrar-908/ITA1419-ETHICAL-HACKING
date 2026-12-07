from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.all_models import User
from app.schemas.all_schemas import Token, UserCreate, UserLogin, UserOut, PasswordChange
from app.api.deps import get_current_active_user, log_audit

router = APIRouter()

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED, summary="Register New User")
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    """
    Register a new employee account. Public registration always assigns 'employee' role
    to prevent privilege escalation.
    """
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists in the system."
        )

    if len(user_in.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters long."
        )

    hashed_pw = get_password_hash(user_in.password)
    new_user = User(
        email=user_in.email,
        hashed_password=hashed_pw,
        full_name=user_in.full_name,
        role="employee",
        department_id=user_in.department_id,
        job_title=user_in.job_title or "Staff Member",
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    log_audit(
        db=db,
        user_id=new_user.id,
        action="USER_REGISTERED",
        entity_type="User",
        entity_id=new_user.id,
        details=f"Registered user: {new_user.email} (Role: {new_user.role})"
    )

    return new_user


@router.post("/login", response_model=Token, summary="Authenticate and Obtain Token")
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    """
    Verify user credentials and return a signed JWT Bearer access token.
    """
    user = db.query(User).filter(User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User account is inactive"
        )

    access_token = create_access_token(
        subject=user.email,
        role=user.role,
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    log_audit(
        db=db,
        user_id=user.id,
        action="USER_LOGIN",
        entity_type="User",
        entity_id=user.id,
        details=f"Successful login for {user.email}"
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@router.get("/me", response_model=UserOut, summary="Get Current Authenticated User")
def get_me(current_user: User = Depends(get_current_active_user)):
    """
    Returns the profile and role details of the current authenticated user.
    """
    return current_user


@router.post("/logout", summary="Logout Current Session")
def logout(current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """
    Logs out the user and writes an audit record.
    """
    log_audit(
        db=db,
        user_id=current_user.id,
        action="USER_LOGOUT",
        entity_type="User",
        entity_id=current_user.id,
        details=f"User {current_user.email} logged out"
    )
    return {"message": "Successfully logged out from AWARENESS.IO"}


@router.post("/change-password", summary="Change Current User Password")
def change_password(
    payload: PasswordChange,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect."
        )
    if len(payload.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 8 characters long."
        )
    current_user.hashed_password = get_password_hash(payload.new_password)
    db.commit()

    log_audit(
        db=db,
        user_id=current_user.id,
        action="PASSWORD_CHANGED",
        entity_type="User",
        entity_id=current_user.id,
        details=f"User {current_user.email} updated account password"
    )
    return {"message": "Password updated successfully."}
