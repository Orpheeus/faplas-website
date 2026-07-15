from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel, create_engine, Session, select
from app.models import Producto

# Configuración del motor de base de datos local
sqlite_file_name = "database.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"
engine = create_engine(sqlite_url, echo=True)


# 1. DEFINICIÓN DEL LIFESPAN (El estándar moderno)
# El decorador @asynccontextmanager le dice a FastAPI que esta función 
# va a controlar todo lo que pasa "mientras la app esté viva".
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Todo el código ANTES del 'yield' se ejecuta al ENCENDER el servidor (Startup)
    SQLModel.metadata.create_all(engine)
    
    yield  # Aquí es donde la aplicación se queda "corriendo" y escuchando peticiones
    
    # Todo el código DESPUÉS del 'yield' se ejecutaría al APAGAR el servidor (Shutdown)
    # (Por ahora no necesitamos limpiar nada al apagar, así que se queda vacío)


# 2. INICIALIZACIÓN DE FASTAPI PASANDO EL LIFESPAN
# Le inyectamos la función directamente al constructor de FastAPI
app = FastAPI(title="API del Catálogo Digital", lifespan=lifespan)

# Configuración de CORS (Cross-Origin Resource Sharing)
# lista de URLs permitidas para hacer peticiones a nuestra API
# Temporalmente pondremos nuestros localhosts de Vite (Frontend) en Windows
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# INYECCION DE MIDDLEWARE EN LA APPLICACION/WEBSITE
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Endpoint de verificación de estado (Health Check)
@app.get("/")
def read_root():
    return {"status": "Backend corriendo perfectamente"}


# Endpoint para obtener todos los productos
@app.get("/api/productos")
def get_productos():
    with Session(engine) as session:
        productos = session.exec(select(Producto)).all()
        return productos

@app.post("/api/productos")
def crear_producto(producto: Producto):
    """
    Este endpoint recibe un objeto "Prdocuto" en el cuerpo de la peticion (JSON),
    lo valida usando SQLModel/Pydantic y lo guarda en la base de datos SQLite.
    """
    # Abrimos la sesion con la base de datos de forma segura
    with Session(engine) as session:
        session.add(producto)  # Agregamos el producto a la sesión
        session.commit()  # Guardamos los cambios en la base de datos
        session.refresh(producto)  # Refrescamos el objeto para obtener el ID generado

        # Devolvemos el producto recién creado, incluyendo su ID
        return producto

@app.get("/api/productos/{producto_id}")
def get_producto(producto_id: int):
    """
    Recibe un ID de producto en la URL y devuelve el producto correspondiente si existe.
    """
    with Session(engine) as session:
        producto = session.get(Producto, producto_id)
        if not producto:
            return {"error": "Producto no encontrado"}
        return producto