import React, { useState } from 'react';

export default function Home() {
  // Datos estáticos temporales para visualizar el diseño.
  // Después esto vendrá de un fetch() a tu API de FastAPI.
  const [products] = useState([
    { id: 1, name: "Limpiador Multiusos Brillo", price: "$120.00", category: "Hogar", image: "✨" },
    { id: 2, name: "Desengrasante Industrial", price: "$280.00", category: "Industrial", image: "🏭" },
    { id: 3, name: "Cloro Concentrado", price: "$95.00", category: "Hogar", image: "💧" },
    { id: 4, name: "Jabón Líquido Antibacterial", price: "$85.00", category: "Cuidado Personal", image: "🧴" },
    { id: 5, name: "Limpiavidrios Cristal", price: "$70.00", category: "Hogar", image: "🪟" },
    { id: 6, name: "Detergente Líquido", price: "$150.00", category: "Lavandería", image: "👕" },
  ]);

  return (
    <div className="flex flex-col min-h-screen pb-12">
      
      {/* Hero Section (Banner principal) */}
      <header className="bg-shiny-navy text-shiny-white py-16 px-8 text-center shadow-inner">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
          Catálogo de Productos
        </h1>
        <p className="text-lg text-shiny-light max-w-2xl mx-auto opacity-90">
          Soluciones de limpieza profesional e industrial. Calidad que se nota en cada gota.
        </p>
      </header>

      {/* Grid de Productos */}
      <main className="grow p-8 max-w-7xl mx-auto w-full mt-4">
        
        {/* Filtros o barra de búsqueda (Placeholder visual) */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-bold text-shiny-navy">Todos los productos</h2>
          <span className="text-sm text-gray-500">{products.length} artículos</span>
        </div>

        {/* Tarjetas de producto */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {products.map((product) => (
            <div 
              key={product.id} 
              className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100 flex flex-col"
            >
              {/* Espacio para la foto del producto (Usamos emojis por ahora) */}
              <div className="h-48 bg-shiny-light flex items-center justify-center text-7xl select-none">
                {product.image}
              </div>
              
              {/* Detalles del producto */}
              <div className="p-5 flex flex-col grow">
                <span className="text-xs font-bold text-shiny-accent uppercase tracking-wider mb-2">
                  {product.category}
                </span>
                <h3 className="text-lg font-bold text-shiny-navy leading-tight mb-2">
                  {product.name}
                </h3>
                
                {/* Empuja el precio y botón hacia abajo si el título es corto */}
                <div className="mt-auto pt-4">
                  <p className="text-2xl font-black text-gray-800 mb-4">{product.price}</p>
                  <button className="w-full bg-shiny-accent text-shiny-white py-2.5 rounded-lg font-semibold hover:bg-opacity-90 active:scale-95 transition-all cursor-pointer">
                    Ver Detalles
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}