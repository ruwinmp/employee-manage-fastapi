from sqlalchemy import or_, select
from sqlalchemy.orm import Session
from app import schema, models


def get_employees(database: Session, search: str = ""):
    query = select(models.Employee).order_by(models.Employee.id)
    if search:
        word = f"%{search}%"
        query = query.where(
            or_(
                models.Employee.firstName.ilike(word),
                models.Employee.lastName.ilike(word)
            )
        )
    return database.scalars(query).all()

def get_employee(database: Session, employee_id: int):
    return database.get(models.Employee, employee_id)

def create_employee(database: Session, employee: schema.EmployeeCreate):
    new_employee = models.Employee(**employee.model_dump())
    database.add(new_employee)
    database.commit()
    database.refresh(new_employee)
    return new_employee

def update_employee(database: Session, existing_employee: models.Employee, updated_employee: schema.EmployeeCreate):
    existing_employee.firstName = updated_employee.firstName
    existing_employee.lastName = updated_employee.lastName
    existing_employee.email = updated_employee.email
    existing_employee.department = updated_employee.department
    existing_employee.hireDate = updated_employee.hireDate
    existing_employee.salary = updated_employee.salary 
    existing_employee.isActive = updated_employee.isActive 
    existing_employee.location = updated_employee.location
    database.commit()
    database.refresh(existing_employee) 
    return existing_employee

def delete_employee(database: Session, employee: models.Employee):
    database.delete(employee)
    database.commit()
