import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api/productos';

function DetalleProducto() {
    const { id } = useParams(); // Extrae el "id" de la URL
    const [producto, setProducto] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const obtenerDetalle = async () => {
            try {
                // Hacemos la peticion al nuevo endpoint GET individual
                const respuesta = await axios.get(`${API_URL}/${id}`);
                setProducto(respuesta.data);
            } catch (error) {
                console.error('Error al obtener el detalle del producto:', err);
                setError('No se pudo cargar la informacion de este producto.');
            } finally {
                setCargando(false);
            }
        };

        obtenerDetalle();
    }, [id]);

    if (cargando) {
        return (
      <div className="flex justify-center items-center min-h-screen bg-gray-900 text-white">
        <div className="text-xl font-semibold animate-pulse">Cargando detalles del producto...</div>
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gray-900 text-white p-4">
        <div className="text-red-500 text-xl font-semibold mb-4">{error || "Producto no encontrado"}</div>
        <Link to="/" className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-lg transition-colors">
          Volver a la tienda
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen p-6 md:p-12 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Botón de regreso */}
        <Link to="/" className="inline-flex items-center text-emerald-400 hover:text-emerald-300 font-medium mb-8 transition-colors">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver al catálogo
        </Link>

        {/* Tarjeta de Detalle del Producto */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8">
          {/* Imagen */}
          <div className="flex items-center justify-center bg-gray-900 rounded-xl overflow-hidden p-4">
            <img 
              src={producto.imagen_url || "https://via.placeholder.com/400"} 
              alt={producto.nombre} 
              className="w-full h-auto max-h-[400px] object-cover rounded-lg shadow-md"
            />
          </div>

          {/* Información */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start gap-4 mb-4">
                <h1 className="text-3xl font-extrabold text-gray-100 tracking-tight">{producto.nombre}</h1>
                <span className={`text-xs px-3 py-1.5 rounded-full font-semibold border ${
                  producto.disponible 
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                    : 'bg-red-500/20 text-red-400 border-red-500/30'
                }`}>
                  {producto.disponible ? 'Disponible' : 'Agotado'}
                </span>
              </div>

              <p className="text-gray-400 text-base leading-relaxed mb-6 whitespace-pre-line">
                {producto.descripcion || "Este producto no cuenta con una descripción detallada todavía."}
              </p>
            </div>

            <div className="border-t border-gray-700 pt-6 mt-6">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-sm text-gray-400 block mb-1">Precio sugerido</span>
                  <span className="text-4xl font-black text-emerald-400">${producto.precio}</span>
                </div>
                
                <button 
                  disabled={!producto.disponible}
                  className={`px-6 py-3 rounded-xl font-bold transition-all duration-300 shadow-lg ${
                    producto.disponible 
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer active:scale-95' 
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {producto.disponible ? 'Añadir a cotización' : 'No disponible'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetalleProducto;