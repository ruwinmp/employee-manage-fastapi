from pydantic import BaseModel


class Employee(BaseModel):
    id: int
    firstName: str
    lastName: str
    email: str
    department: str
    hireDate: str
    salary: float
    isActive: bool
    location: str

class EmployeeCreate(BaseModel):
    firstName: str
    lastName: str
    email: str
    department: str
    hireDate: str
    salary: float
    isActive: bool
    location: str

class EmployeeResponse(EmployeeCreate):
    id: int