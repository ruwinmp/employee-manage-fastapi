from pydantic import BaseModel, ConfigDict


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
    model_config =  ConfigDict(from_attibutes=True)