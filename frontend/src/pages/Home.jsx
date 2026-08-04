import { useEffect, useState } from 'react';
import api from '../api';

export default function Home() {
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/productos/')
      .then(response => {
        setProductos(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error al cargar productos:', err);
        setError('No se pudo conectar con el servidor para cargar el catálogo.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Catálogo de Productos</h1>
        <p className="text-slate-500 mt-2 text-lg">Consulta nuestros precios actualizados y arma tu cotización.</p>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded shadow-sm">
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-slate-400">Cargando productos desde el servidor...</div>
      ) : productos.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-slate-200">
          <p className="text-slate-500 text-lg">No hay productos disponibles para cotizar en este momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {productos.map(prod => (
            <div key={prod.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-200 overflow-hidden flex flex-col justify-between">
              <div>
                {/* Visualización de la imagen real */}
                {prod.imagen_url ? (
                  <img src={prod.imagen_url} alt={prod.nombre} className="h-48 w-full object-cover bg-slate-100" />
                ) : (
                  <div className="bg-slate-100 h-48 w-full flex items-center justify-center text-slate-400 text-sm font-medium">
                    Sin imagen disponible
                  </div>
                )}
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-800">{prod.nombre}</h3>
                  <p className="text-2xl font-black text-indigo-600 mt-2">${prod.precio}</p>
                  <p className="text-slate-500 text-sm mt-3 line-clamp-2">{prod.descripcion || 'Sin descripción detallada.'}</p>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button 
                  onClick={() => alert(`Añadido a cotización: ${prod.nombre}`)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-xl transition-colors text-sm shadow-sm"
                >
                  Añadir a Cotización
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}