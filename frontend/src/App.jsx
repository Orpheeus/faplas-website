import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import './App.css'; 

function App() {
  return (
    <Router>
      {/* Cambiamos los tonos genéricos de slate por nuestros colores shiny */}
      <div className="min-h-screen bg-shiny-light text-shiny-navy font-sans">
        
        {/* Barra de navegación con Azul Marino de shiny */}
        <nav className="bg-shiny-navy text-shiny-white px-8 py-4 flex justify-between items-center shadow">
          <span className="font-bold tracking-wider text-lg">SHINY</span>
          <div className="space-x-6 text-sm font-medium">
            <Link to="/" className="hover:text-shiny-accent transition-colors">Catálogo (Público)</Link>
            <Link to="/login" className="hover:text-shiny-accent transition-colors">Login Admin</Link>
            <Link to="/admin" className="hover:text-shiny-accent transition-colors">Panel Admin</Link>
          </div>
        </nav>

        {/* Definición de las Rutas */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;