from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.all_models import Department, User
from app.schemas.all_schemas import DepartmentOut, DepartmentCreate, DepartmentUpdate
from app.api.deps import require_admin, get_current_active_user, log_audit

router = APIRouter()

@router.get("/public", summary="Public Department Options for Registration")
def list_public_departments(db: Session = Depends(get_db)):
    """
    Returns minimal department metadata (id, name, code) for employee registration.
    """
    departments = db.query(Department).order_by(Department.name.asc()).all()
    return [{"id": d.id, "name": d.name, "code": d.code} for d in departments]


@router.get("", response_model=List[DepartmentOut], summary="List All Departments")
@router.get("/", response_model=List[DepartmentOut], include_in_schema=False)
def list_departments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    List departments with dynamic employee headcount.
    """
    departments = db.query(Department).all()
    results = []
    for dept in departments:
        headcount = db.query(func.count(User.id)).filter(User.department_id == dept.id).scalar() or 0
        dept_dict = {
            "id": dept.id,
            "name": dept.name,
            "code": dept.code,
            "description": dept.description,
            "risk_score": dept.risk_score,
            "created_at": dept.created_at,
            "updated_at": dept.updated_at,
            "employee_count": headcount
        }
        results.append(DepartmentOut(**dept_dict))
    return results


@router.post("", response_model=DepartmentOut, status_code=status.HTTP_201_CREATED, summary="Create Department")
@router.post("/", response_model=DepartmentOut, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_department(
    dept_in: DepartmentCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    if db.query(Department).filter(Department.name == dept_in.name).first():
        raise HTTPException(status_code=400, detail="Department with this name already exists")

    dept = Department(
        name=dept_in.name,
        code=dept_in.code.upper(),
        description=dept_in.description,
        risk_score=dept_in.risk_score or 25.0
    )
    db.add(dept)
    db.commit()
    db.refresh(dept)

    log_audit(
        db=db,
        user_id=admin.id,
        action="DEPARTMENT_CREATED",
        entity_type="Department",
        entity_id=dept.id,
        details=f"Created department: {dept.name} ({dept.code})"
    )

    return DepartmentOut(
        id=dept.id,
        name=dept.name,
        code=dept.code,
        description=dept.description,
        risk_score=dept.risk_score,
        created_at=dept.created_at,
        updated_at=dept.updated_at,
        employee_count=0
    )


@router.get("/{dept_id}", response_model=DepartmentOut, summary="Get Department Details")
def get_department(
    dept_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    headcount = db.query(func.count(User.id)).filter(User.department_id == dept.id).scalar() or 0
    return DepartmentOut(
        id=dept.id,
        name=dept.name,
        code=dept.code,
        description=dept.description,
        risk_score=dept.risk_score,
        created_at=dept.created_at,
        updated_at=dept.updated_at,
        employee_count=headcount
    )


@router.put("/{dept_id}", response_model=DepartmentOut, summary="Update Department")
def update_department(
    dept_id: int,
    dept_in: DepartmentUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")

    if dept_in.name:
        dept.name = dept_in.name
    if dept_in.code:
        dept.code = dept_in.code.upper()
    if dept_in.description is not None:
        dept.description = dept_in.description
    if dept_in.risk_score is not None:
        dept.risk_score = dept_in.risk_score

    db.commit()
    db.refresh(dept)

    headcount = db.query(func.count(User.id)).filter(User.department_id == dept.id).scalar() or 0
    return DepartmentOut(
        id=dept.id,
        name=dept.name,
        code=dept.code,
        description=dept.description,
        risk_score=dept.risk_score,
        created_at=dept.created_at,
        updated_at=dept.updated_at,
        employee_count=headcount
    )


@router.delete("/{dept_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete Department")
def delete_department(
    dept_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")

    db.delete(dept)
    db.commit()
    return None
