from app import schema
from app.data import employees


def get_employees(search: str = ""):
    if not search:
        return employees

    search_lower = search.lower()
    return [
        employee 
        for employee in employees
        if search_lower in employee["firstName"].lower()
    ]

def get_employee(employee_id: int):
    return next(
        (employee for employee in employees if employee["id"] == employee_id),
        None
    )

def create_employee(employee: schema.EmployeeCreate):
    new_id = max((employee["id"] for employee in employees), default=0) + 1
    new_employee = {
        "id": new_id,
        **employee.model_dump()
    }
    employees.append(new_employee)
    return new_employee

def update_employee(existing_employee: dict, updated_employee: schema.EmployeeCreate):
    existing_employee.update(updated_employee.model_dump())
    return existing_employee

def delete_employee(employee: dict):
    employees.remove(employee)
