from fastapi import APIRouter, HTTPException, Response
from app import schema, utils


router = APIRouter(prefix="/employees", tags=["Employees"])


@router.get("", response_model=list[schema.EmployeeResponse])
def get_employees(search: str = None):
    return utils.get_employees(search)

@router.get("/{employee_id}", response_model=schema.EmployeeResponse)
def get_employee(employee_id: int):
    employee = utils.get_employee(employee_id)
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee

@router.post("", response_model=schema.EmployeeResponse, status_code=201)
def create_employee(employee: schema.EmployeeCreate):
    return utils.create_employee(employee)

@router.put("/{employee_id}", response_model=schema.EmployeeResponse)
def update_employee(employee_id: int, updated_employee: schema.EmployeeCreate):
    existing_employee = utils.get_employee(employee_id)
    if existing_employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return utils.update_employee(existing_employee, updated_employee)

@router.delete("/{employee_id}", status_code=204)
def delete_employee(employee_id: int):
    existing_employee = utils.get_employee(employee_id)
    if existing_employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    utils.delete_employee(existing_employee)
    return Response(status_code=204)