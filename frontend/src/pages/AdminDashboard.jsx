import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function AdminDashboard() {
  const [productos, setProductos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagenFile, setImagenFile] = useState(null);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const cargarProductosAdmin = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await api.get('/api/productos/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProductos(response.data);
    } catch (err) {
      console.error('Error al cargar productos:', err);
      if (err.response && err.response.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError('No se pudo cargar el inventario.');
      }
    }
  };

  useEffect(() => {
    cargarProductosAdmin();
  }, []);

  const handleCrearProducto = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      let imagenUrlFinal = '';

      // 1. Si el usuario seleccionó una imagen, la subimos primero al endpoint de FastAPI
      if (imagenFile) {
        const formData = new FormData();
        formData.append('file', imagenFile);

        const uploadResponse = await api.post('/api/productos/subir-imagen', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`
          }
        });
        imagenUrlFinal = uploadResponse.data.imagen_url;
      }

      // 2. Creamos el producto enviando la URL de la imagen obtenida
      await api.post('/api/productos/', {
        nombre,
        precio: parseFloat(precio),
        stock: parseInt(stock),
        descripcion,
        imagen_url: imagenUrlFinal
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccess('¡Producto creado exitosamente!');
      setNombre('');
      setPrecio('');
      setStock('');
      setDescripcion('');
      setImagenFile(null);
      
      cargarProductosAdmin();
    } catch (err) {
      console.error('Error al crear producto:', err);
      setError('Error al registrar el producto o subir la imagen.');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarProducto = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;

    const token = localStorage.getItem('token');
    try {
      await api.delete(`/api/productos/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      cargarProductosAdmin();
    } catch (err) {
      console.error('Error al eliminar:', err);
      alert('No se pudo eliminar el producto.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex justify-between items-center mb-10 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Panel de Administración</h1>
          <p className="text-slate-500 mt-1">Gestión interna de inventario y cotizaciones de FAPLAS.</p>
        </div>
        <button 
          onClick={handleLogout}
          className="bg-red-50 hover:bg-red-100 text-red-600 font-medium px-4 py-2 rounded-xl transition-colors text-sm border border-red-200"
        >
          Cerrar Sesión
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-4 mb-6 rounded-xl text-sm border border-red-200">{error}</div>}
      {success && <div className="bg-emerald-50 text-emerald-700 p-4 mb-6 rounded-xl text-sm border border-emerald-200">{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulario con campo de imagen */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Añadir Nuevo Producto</h2>
          <form onSubmit={handleCrearProducto} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
              <input 
                type="text" 
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Ej. Placa Acrílica"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Precio ($)</label>
              <input 
                type="number" 
                step="0.01"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Stock</label>
              <input 
                type="number" 
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
              <textarea 
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows="2"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Detalles del producto..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Imagen del Producto</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setImagenFile(e.target.files[0])}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-xl transition-colors text-sm shadow-sm disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar Producto'}
            </button>
          </form>
        </div>

        {/* Listado de Inventario con vista previa de imagen */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Inventario Actual</h2>
          {productos.length === 0 ? (
            <p className="text-slate-400 text-sm py-8 text-center">No hay productos registrados en el sistema.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-medium">
                    <th className="pb-3">Imagen</th>
                    <th className="pb-3">Nombre</th>
                    <th className="pb-3">Precio</th>
                    <th className="pb-3">Stock</th>
                    <th className="pb-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productos.map(prod => (
                    <tr key={prod.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5">
                        {prod.imagen_url ? (
                          <img src={prod.imagen_url} alt={prod.nombre} className="w-12 h-12 object-cover rounded-lg border border-slate-200" />
                        ) : (
                          <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 text-xs">Sin img</div>
                        )}
                      </td>
                      <td className="py-3.5 font-medium text-slate-800">{prod.nombre}</td>
                      <td className="py-3.5 text-indigo-600 font-bold">${prod.precio}</td>
                      <td className="py-3.5 text-slate-600">{prod.stock} un.</td>
                      <td className="py-3.5 text-right">
                        <button 
                          onClick={() => handleEliminarProducto(prod.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-600 font-medium px-3 py-1.5 rounded-lg transition-colors text-xs"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}