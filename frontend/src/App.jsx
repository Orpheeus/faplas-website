import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = "http://localhost:8000/api/productos";

function App() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        const respuesta = await axios.get(API_URL);
        setProductos(respuesta.data);
      } catch (err) {
        console.error("Error conectando al backend:", err);
        setError("No se pudo cargar el catálogo. Inténtalo más tarde.");
      } finally {
        setCargando(false);
      }
    };

    obtenerProductos();
  }, []);

  if (cargando) return <div style={{ color: 'white', textAlign: 'center', marginTop: '40px' }}>Cargando catálogo...</div>;
  if (error) return <div style={{ color: '#ef4444', textAlign: 'center', marginTop: '40px' }}>{error}</div>;

  return (
    <div style={{ backgroundColor: '#111827', color: 'white', minHeight: '100vh', padding: '32px', fontFamily: 'sans-serif' }}>
      <header style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#34d399', margin: '0' }}>Vitrina Digital Local</h1>
        <p style={{ color: '#9ca3af', marginTop: '8px' }}>Productos reales desde la base de datos (FastAPI + SQLModel)</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px', maxWidth: '1100px', margin: '0 auto' }}>
        {productos.map((producto) => (
          <div key={producto.id} style={{ backgroundColor: '#1f2937', borderRadius: '8px', padding: '24px', border: '1px solid #374151', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
            <img 
              src={producto.imagen_url || "https://via.placeholder.com/150"} 
              alt={producto.nombre} 
              style={{ width: '100%', height: '192px', objectFit: 'cover', borderRadius: '6px', marginBottom: '16px' }}
            />
            <h2 style={{ fontSize: '20px', fontWeight: '600', margin: '0' }}>{producto.nombre}</h2>
            <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '8px', lineHeight: '1.4' }}>{producto.descripcion}</p>
            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'between', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#34d399' }}>${producto.precio}</span>
              <span style={{ fontSize: '12px', padding: '4px 8px', borderRadius: '4px', backgroundColor: producto.disponible ? 'rgba(52,211,153,0.2)' : 'rgba(239,68,68,0.2)', color: producto.disponible ? '#34d399' : '#ef4444' }}>
                {producto.disponible ? 'Disponible' : 'Agotado'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;