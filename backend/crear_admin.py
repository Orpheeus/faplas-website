from sqlmodel import Session
from app.main import engine, Usuario, obtener_password_hash, SQLModel

def crear_usuario_admin():
    SQLModel.metadata.create_all(engine)

    with Session(engine) as session:
        password_plana = "admin123"  
        hashed_password = obtener_password_hash(password_plana)

        nuevo_admin = Usuario(
            username="admin_shiny",
            hashed_password=hashed_password,
        )

        session.add(nuevo_admin)
        session.commit()
        print(f"Usuario '{nuevo_admin.username}' creado con éxito.")

if __name__ == "__main__":
    crear_usuario_admin()