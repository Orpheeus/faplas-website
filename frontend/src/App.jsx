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
        // Si la respuesta es vacía, aseguramos un array vacío
        setProductos(respuesta.data || []);
      } catch (err) {
        console.error("Error conectando al backend:", err);
        setError("No se pudo cargar el catálogo. Inténtalo más tarde.");
      } finally {
        setCargando(false);
      }
    };

    obtenerProductos();
  }, []);

  if (cargando) {
    return <div className="text-white text-center mt-10 text-xl font-semibold">Cargando catálogo...</div>;
  }
  
  if (error) {
    return <div className="text-red-500 text-center mt-10 text-xl font-semibold">{error}</div>;
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen p-8 font-sans">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-emerald-400 tracking-tight">Vitrina Digital Local</h1>
        <p className="text-gray-400 mt-2 text-lg">Productos reales desde la base de datos (FastAPI + SQLModel)</p>
      </header>

      {/* Este es el panel central que queremos llenar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {productos.length === 0 ? (
          <p className="text-gray-400 text-center col-span-4 mt-10">Tu catálogo está vacío por ahora.</p>
        ) : (
          productos.map((producto) => (
            <div key={producto.id} className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-lg hover:border-emerald-500 transition-colors duration-300">
              <img 
                src={producto.imagen_url || "https://via.placeholder.com/150"} 
                alt={producto.nombre} 
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              <h2 className="text-xl font-bold tracking-tight text-gray-100">{producto.nombre}</h2>
              <p className="text-gray-400 text-sm mt-2 line-clamp-3 leading-relaxed">{producto.descripcion}</p>
              
              <div className="mt-5 flex justify-between items-center">
                <span className="text-2xl font-black text-emerald-400">${producto.precio}</span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  producto.disponible 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}>
                  {producto.disponible ? 'Disponible' : 'Agotado'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;