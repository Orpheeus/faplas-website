import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  // Estado temporal para manejar los inputs
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Aquí conectaremos con el endpoint de login de FastAPI más adelante
    console.log("Intentando iniciar sesión con:", credentials);
    
    // Simulación: Al "iniciar sesión", lo mandamos al panel de control
    navigate('/admin');
  };

  return (
    <div className="min-h-[calc(100vh-76px)] flex items-center justify-center bg-shiny-light px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* Cabecera de la tarjeta */}
        <div className="bg-shiny-navy py-8 text-center">
          <h2 className="text-3xl font-black text-shiny-white tracking-widest">SHINY</h2>
          <p className="text-shiny-light text-sm mt-2 opacity-90 font-medium">
            Acceso Seguro
          </p>
        </div>

        {/* Formulario */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-shiny-navy mb-2">
                Usuario
              </label>
              <input
                type="text"
                name="username"
                value={credentials.username}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-shiny-accent focus:border-transparent transition-all"
                placeholder="admin"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-shiny-navy mb-2">
                Contraseña
              </label>
              <input
                type="password"
                name="password"
                value={credentials.password}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-shiny-accent focus:border-transparent transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-shiny-accent text-shiny-white py-3.5 rounded-lg font-bold text-lg hover:bg-opacity-90 active:scale-95 transition-all shadow-md mt-4 cursor-pointer"
            >
              Entrar al Sistema
            </button>
          </form>

          {/* Enlace sutil para regresar si el admin entró por error */}
          <div className="mt-8 text-center">
            <Link 
              to="/" 
              className="text-sm text-gray-400 hover:text-shiny-navy font-medium transition-colors"
            >
              ← Volver al catálogo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}