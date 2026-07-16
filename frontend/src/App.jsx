import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function App() {
  const [productos, setProductos] = useState([]);

  // Petición al backend para traer todos los productos al cargar la página
  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        const respuesta = await axios.get("http://localhost:8000/api/productos");
        setProductos(respuesta.data);
      } catch (error) {
        console.error("Error al conectar con la API:", error);
      }
    };

    obtenerProductos();
  }, []);

  return (
    <div className="bg-gray-900 text-white min-h-screen p-8 font-sans">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-emerald-400 tracking-tight">Vitrina Digital Local</h1>
        <p className="text-gray-400 mt-2 text-lg">Productos reales desde la base de datos (FastAPI + SQLModel)</p>
      </header>

      {/* Este es el panel central que llenamos dinámicamente */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {productos.length === 0 ? (
          <p className="text-gray-400 text-center col-span-4 mt-10">Tu catálogo está vacío por ahora.</p>
        ) : (
          productos.map((producto) => (
            <Link 
              key={producto.id} 
              to={`/producto/${producto.id}`}
              className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-lg hover:border-emerald-500 transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between cursor-pointer block"
            >
              <div>
                <img 
                  src={producto.imagen_url || "https://via.placeholder.com/150"} 
                  alt={producto.nombre} 
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
                <h2 className="text-xl font-bold tracking-tight text-gray-100 hover:text-emerald-400 transition-colors">
                  {producto.nombre}
                </h2>
                <p className="text-gray-400 text-sm mt-2 line-clamp-3 leading-relaxed">
                  {producto.descripcion}
                </p>
              </div>
              
              <div className="mt-5 flex justify-between items-center border-t border-gray-700/50 pt-4">
                <span className="text-2xl font-black text-emerald-400">${producto.precio}</span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  producto.disponible 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}>
                  {producto.disponible ? 'Disponible' : 'Agotado'}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

export default App;