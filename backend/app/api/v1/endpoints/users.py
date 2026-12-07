from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_password_hash
from app.models.all_models import User, Department
from app.schemas.all_schemas import UserOut, UserCreate, UserUpdate
from app.api.deps import require_admin, get_current_active_user, log_audit

router = APIRouter()

@router.get("", response_model=List[UserOut], summary="List Users & Test Employees")
@router.get("/", response_model=List[UserOut], include_in_schema=False)
def list_users(
    search: Optional[str] = None,
    department_id: Optional[int] = None,
    role: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Retrieve registered users and test employees with optional filtering.
    """
    query = db.query(User)
    # Security: Standard employees can only view their own profile; admins & analysts can view all
    if current_user.role not in ["admin", "analyst"]:
        return [current_user]

    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (User.full_name.ilike(search_filter)) |
            (User.email.ilike(search_filter)) |
            (User.job_title.ilike(search_filter))
        )
    if department_id:
        query = query.filter(User.department_id == department_id)
    if role:
        query = query.filter(User.role == role)

    return query.offset(skip).limit(limit).all()


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED, summary="Create User / Test Subject")
@router.post("/", response_model=UserOut, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_user(
    user_in: UserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    Admin endpoint to enroll an authorized test employee.
    """
    if db.query(User).filter(User.email == user_in.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists."
        )

    hashed_pw = get_password_hash(user_in.password)
    user = User(
        email=user_in.email,
        hashed_password=hashed_pw,
        full_name=user_in.full_name,
        role=user_in.role,
        department_id=user_in.department_id,
        job_title=user_in.job_title,
        is_active=user_in.is_active
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    log_audit(
        db=db,
        user_id=admin.id,
        action="EMPLOYEE_ENROLLED",
        entity_type="User",
        entity_id=user.id,
        details=f"Admin {admin.email} enrolled test subject {user.email}"
    )

    return user


@router.get("/{user_id}", response_model=UserOut, summary="Get User by ID")
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Security: Standard employees cannot access other employees' records
    if current_user.role not in ["admin", "analyst"] and current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: You cannot view other employee records."
        )
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


@router.put("/{user_id}", response_model=UserOut, summary="Update User Details")
def update_user(
    user_id: int,
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if user_in.full_name is not None:
        user.full_name = user_in.full_name
    if user_in.department_id is not None:
        user.department_id = user_in.department_id
    if user_in.job_title is not None:
        user.job_title = user_in.job_title
    if user_in.role is not None:
        user.role = user_in.role
    if user_in.is_active is not None:
        user.is_active = user_in.is_active
    if user_in.password:
        user.hashed_password = get_password_hash(user_in.password)

    db.commit()
    db.refresh(user)

    log_audit(
        db=db,
        user_id=admin.id,
        action="USER_UPDATED",
        entity_type="User",
        entity_id=user.id,
        details=f"Admin updated user {user.email}"
    )

    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete User")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user_email = user.email
    db.delete(user)
    db.commit()

    log_audit(
        db=db,
        user_id=admin.id,
        action="USER_DELETED",
        entity_type="User",
        entity_id=user_id,
        details=f"Admin deleted user {user_email}"
    )
    return None
