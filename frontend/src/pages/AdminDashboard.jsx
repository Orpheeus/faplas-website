import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const navigate = useNavigate();
  
  const [products, setProducts] = useState([
    { id: 1, name: "Limpiador Multiusos Brillo", price: "$120.00", category: "Hogar", stock: 45, image: null },
    { id: 2, name: "Desengrasante Industrial", price: "$280.00", category: "Industrial", stock: 12, image: null },
    { id: 3, name: "Cloro Concentrado", price: "$95.00", category: "Hogar", stock: 80, image: null },
    { id: 4, name: "Jabón Líquido Antibacterial", price: "$85.00", category: "Cuidado Personal", stock: 34, image: null },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState(null); 
  const [formData, setFormData] = useState({
    name: '',
    category: 'Hogar',
    price: '',
    stock: '',
    imageFile: null 
  });

  const handleLogout = () => {
    navigate('/');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, imageFile: file });
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    
    const newProduct = {
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1, // Mejoramos la forma de asignar ID
      name: formData.name,
      price: `$${formData.price}`,
      category: formData.category,
      stock: parseInt(formData.stock),
      image: imagePreview 
    };
    
    setProducts([...products, newProduct]);
    
    setIsModalOpen(false); 
    setFormData({ name: '', category: 'Hogar', price: '', stock: '', imageFile: null });
    setImagePreview(null);
  };

  // NUEVA FUNCIÓN: Eliminar Producto
  const handleDeleteProduct = (id) => {
    // Pedimos confirmación para evitar borrados accidentales
    const isConfirmed = window.confirm("¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.");
    
    if (isConfirmed) {
      // Filtramos el arreglo para conservar solo los productos que NO coincidan con el ID a borrar
      const updatedProducts = products.filter(product => product.id !== id);
      setProducts(updatedProducts);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({ name: '', category: 'Hogar', price: '', stock: '', imageFile: null });
    setImagePreview(null);
  };

  return (
    <div className="min-h-screen bg-shiny-light pb-12 relative">
      
      <header className="bg-white shadow-sm border-b border-gray-200 px-8 py-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-shiny-navy">Panel de Control</h1>
          <p className="text-sm text-gray-500">Gestión de inventario de Shiny</p>
        </div>
        <button 
          onClick={handleLogout}
          className="text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg font-bold text-sm transition-colors cursor-pointer"
        >
          Cerrar Sesión
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-8 mt-8">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-xl font-bold text-gray-800">Tus Productos</h2>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-shiny-accent text-shiny-white px-6 py-2.5 rounded-lg font-bold hover:bg-opacity-90 active:scale-95 transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <span className="text-xl leading-none mb-0.5">+</span> Añadir Nuevo Producto
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-shiny-navy text-shiny-white">
                  <th className="py-4 px-6 font-semibold text-sm tracking-wide">ID</th>
                  <th className="py-4 px-6 font-semibold text-sm tracking-wide">Producto</th>
                  <th className="py-4 px-6 font-semibold text-sm tracking-wide">Categoría</th>
                  <th className="py-4 px-6 font-semibold text-sm tracking-wide">Precio</th>
                  <th className="py-4 px-6 font-semibold text-sm tracking-wide">Stock</th>
                  <th className="py-4 px-6 font-semibold text-sm tracking-wide text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 text-sm text-gray-500 font-mono">#{product.id}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-gray-400 text-[10px] uppercase font-bold">Sin foto</span>
                          )}
                        </div>
                        <span className="font-bold text-shiny-navy">{product.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="bg-blue-50 text-shiny-accent text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider border border-blue-100">
                        {product.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-gray-800">{product.price}</td>
                    <td className="py-4 px-6 text-sm font-medium text-gray-600">{product.stock} un.</td>
                    <td className="py-4 px-6 text-right space-x-4">
                      <button className="text-shiny-accent hover:text-blue-800 font-bold text-sm transition-colors cursor-pointer">Editar</button>
                      
                      {/* BOTÓN ACTUALIZADO */}
                      <button 
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-red-500 hover:text-red-700 font-bold text-sm transition-colors cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {products.length === 0 && (
            <div className="p-12 text-center text-gray-500 flex flex-col items-center">
              <span className="text-4xl mb-3">📦</span>
              <p className="font-medium">No hay productos registrados en el catálogo.</p>
            </div>
          )}
        </div>
      </main>

      {/* Modal / Ventana Emergente */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            
            <div className="bg-shiny-navy px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-shiny-white">Nuevo Producto</h3>
              <button 
                onClick={closeModal}
                className="text-shiny-light hover:text-white text-xl leading-none font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              
              <div>
                <label className="block text-sm font-bold text-shiny-navy mb-2">Fotografía del Producto</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl opacity-30">📷</span>
                    )}
                  </div>
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png, image/webp" 
                    onChange={handleImageChange}
                    className="block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-bold
                      file:bg-blue-50 file:text-shiny-accent
                      hover:file:bg-blue-100 transition-colors cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-shiny-navy mb-1">Nombre del producto</label>
                <input 
                  type="text" name="name" required
                  value={formData.name} onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-shiny-accent"
                  placeholder="Ej. Desengrasante"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-shiny-navy mb-1">Categoría</label>
                <select 
                  name="category"
                  value={formData.category} onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-shiny-accent bg-white"
                >
                  <option value="Hogar">Hogar</option>
                  <option value="Industrial">Industrial</option>
                  <option value="Cuidado Personal">Cuidado Personal</option>
                  <option value="Accesorios">Accesorios</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-shiny-navy mb-1">Precio ($)</label>
                  <input 
                    type="number" step="0.01" name="price" required
                    value={formData.price} onChange={handleInputChange}
                    className="w-full px-3 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-shiny-accent"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-shiny-navy mb-1">Stock Inicial</label>
                  <input 
                    type="number" name="stock" required
                    value={formData.stock} onChange={handleInputChange}
                    className="w-full px-3 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-shiny-accent"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
                <button 
                  type="button" 
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-500 hover:bg-gray-100 font-bold rounded transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="bg-shiny-accent hover:bg-opacity-90 text-white px-6 py-2 font-bold rounded transition-all cursor-pointer shadow-sm"
                >
                  Guardar Producto
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}