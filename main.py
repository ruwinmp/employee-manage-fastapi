from pathlib import Path
import uvicorn 
from fastapi import FastAPI
from fastapi.responses import FileResponse
from app.data_access import Base, engine
from fastapi.staticfiles import StaticFiles
from app.routes import router

BASE_DIR = Path(__file__).resolve().parent
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Employee Management API", description="API for managing employees", version="1.0.0")
app.include_router(router)

app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

@app.get("/", include_in_schema=False)
def root():
    return FileResponse(BASE_DIR / "index.html")

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000)