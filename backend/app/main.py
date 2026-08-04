import os
from datetime import datetime, timedelta, timezone
from typing import Optional
import shutil
from uuid import uuid4
from contextlib import asynccontextmanager
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel, create_engine, Session, select, Field
from app.models import Producto
import jwt
from passlib.context import CryptContext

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

from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from passlib.context import CryptContext
import jwt
from sqlmodel import Field, SQLModel, Session, select 

# Configuración de Seguridad JWT
SECRET_KEY = "tu_clave_secreta_super_segura"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# Modelo de base de datos
class Usuario(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True)
    hashed_password: str 

# Funciones de seguridad
def verificar_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def obtener_password_hash(password):
    return pwd_context.hash(password)

def crear_token_acceso(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# Dependencia (Candado)
def get_usuario_actual(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales inválidas",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
        
    with Session(engine) as session:
        usuario = session.exec(select(Usuario).where(Usuario.username == username)).first()
        if usuario is None:
            raise credentials_exception
        return usuario

# Endpoint de Login
@app.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    with Session(engine) as session:
        usuario = session.exec(select(Usuario).where(Usuario.username == form_data.username)).first()
        
        if not usuario or not verificar_password(form_data.password, usuario.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Usuario o contraseña incorrectos",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = crear_token_acceso(
            data={"sub": usuario.username}, expires_delta=access_token_expires
        )
        return {"access_token": access_token, "token_type": "bearer"}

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
@app.get("/api/productos/")
def get_productos():
    with Session(engine) as session:
        productos = session.exec(select(Producto)).all()
        return productos

@app.post("/api/productos/")
def crear_producto(producto: Producto, usuario_actual: Usuario = Depends(get_usuario_actual)):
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
        if db_producto.imagen_url and "static/uploads" in db_producto.imagen_url:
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