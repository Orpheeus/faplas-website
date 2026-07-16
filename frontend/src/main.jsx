import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import DetalleProducto from './DetalleProducto.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Ruta de la Vitrina Principal */}
        <Route path="/" element={<App />} />
        
        {/* Ruta Dinámica para el Detalle de cada Producto */}
        <Route path="/producto/:id" element={<DetalleProducto />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)