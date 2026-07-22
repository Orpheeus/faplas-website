import os
import shutil
from uuid import uuid4
from contextlib import asynccontextmanager
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel, create_engine, Session, select
from app.models import Producto

# Configuración del motor de base de datos local
sqlite_file_name = "database.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"
engine = create_engine(sqlite_url, echo=True)


# 1. DEFINICIÓN DEL LIFESPAN
@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    yield 


# 2. INICIALIZACIÓN DE FASTAPI PASANDO EL LIFESPAN
app = FastAPI(title="API del Catálogo Digital", lifespan=lifespan)

# -----------------------------------------------------------------------------
# CONFIGURACIÓN DE ARCHIVOS ESTÁTICOS (Para las imágenes)
# -----------------------------------------------------------------------------
UPLOAD_DIR = "static/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
# Esto permite que el frontend acceda a las imágenes a través de una URL
app.mount("/static", StaticFiles(directory="static"), name="static")

# Configuración de CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Endpoint de verificación de estado
@app.get("/")
def read_root():
    return {"status": "Backend corriendo perfectamente"}


# -----------------------------------------------------------------------------
# ENDPOINTS ORIGINALES (GET y POST básico)
# -----------------------------------------------------------------------------
@app.get("/api/productos")
def get_productos():
    with Session(engine) as session:
        productos = session.exec(select(Producto)).all()
        return productos

@app.post("/api/productos")
def crear_producto(producto: Producto):
    with Session(engine) as session:
        session.add(producto)
        session.commit()
        session.refresh(producto)
        return producto

@app.get("/api/productos/{producto_id}")
def get_producto(producto_id: int):
    with Session(engine) as session:
        producto = session.get(Producto, producto_id)
        if not producto:
            # Es mejor usar HTTPException para retornar un status 404 real
            raise HTTPException(status_code=404, detail="Producto no encontrado")
        return producto


# -----------------------------------------------------------------------------
# NUEVOS ENDPOINTS: ACTUALIZAR Y ELIMINAR
# -----------------------------------------------------------------------------
@app.put("/api/productos/{producto_id}")
def actualizar_producto(producto_id: int, producto_actualizado: Producto):
    with Session(engine) as session:
        db_producto = session.get(Producto, producto_id)
        if not db_producto:
            raise HTTPException(status_code=404, detail="Producto no encontrado")
        
        # Actualizamos solo los datos que se enviaron
        datos_nuevos = producto_actualizado.dict(exclude_unset=True)
        for clave, valor in datos_nuevos.items():
            setattr(db_producto, clave, valor)
            
        session.add(db_producto)
        session.commit()
        session.refresh(db_producto)
        return db_producto


@app.delete("/api/productos/{producto_id}")
def eliminar_producto(producto_id: int):
    with Session(engine) as session:
        db_producto = session.get(Producto, producto_id)
        if not db_producto:
            raise HTTPException(status_code=404, detail="Producto no encontrado")
        
        # Opcional: Borrar la imagen física asociada del servidor para no acumular basura
        if db_producto.image_url and "static/uploads" in db_producto.image_url:
            nombre_archivo = db_producto.imagen_url.split("/")[-1]
            ruta_archivo = os.path.join(UPLOAD_DIR, nombre_archivo)
            if os.path.exists(ruta_archivo):
                os.remove(ruta_archivo)

        session.delete(db_producto)
        session.commit()
        return {"ok": True, "message": "Producto eliminado exitosamente"}


# -----------------------------------------------------------------------------
# NUEVO ENDPOINT: SUBIR IMAGEN
# -----------------------------------------------------------------------------
@app.post("/api/productos/subir-imagen")
def subir_imagen(file: UploadFile = File(...)):
    extension = os.path.splitext(file.filename)[1].lower()
    if extension not in [".jpg", ".jpeg", ".png", ".webp"]:
        raise HTTPException(status_code=400, detail="Formato no permitido. Usa JPG, PNG o WEBP.")
    
    nuevo_nombre = f"{uuid4()}{extension}"
    ruta_archivo = os.path.join(UPLOAD_DIR, nuevo_nombre)
    
    try:
        with open(ruta_archivo, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"No se pudo guardar la imagen: {str(e)}")
    
    url_publica = f"http://localhost:8000/static/uploads/{nuevo_nombre}"
    return {"imagen_url": url_publica}