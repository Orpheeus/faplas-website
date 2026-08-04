import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
        {/* Barra de navegación temporal para cambiar entre vistas fácilmente */}
        <nav className="bg-slate-900 text-white px-8 py-4 flex justify-between items-center shadow">
          <span className="font-bold tracking-wider">FAPLAS</span>
          <div className="space-x-6 text-sm font-medium">
            <Link to="/" className="hover:text-emerald-400 transition-colors">Catálogo (Público)</Link>
            <Link to="/login" className="hover:text-emerald-400 transition-colors">Login Admin</Link>
            <Link to="/admin" className="hover:text-emerald-400 transition-colors">Panel Admin</Link>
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