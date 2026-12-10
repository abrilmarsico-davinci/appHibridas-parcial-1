import { Routes, Route } from 'react-router-dom';

import PublicLayout from './components/PublicLayout';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

import Home from './pages/Home';
import MovieDetail from './pages/MovieDetail';
import Genres from './pages/Genres';
import Login from './pages/Login';
import Register from './pages/Register';
import Perfil from './pages/Perfil';
import NotFound from './pages/NotFound';
import AccesoDenegado from './pages/AccesoDenegado';

import Admin from './pages/admin/Admin';
import AdminPeliculas from './pages/admin/AdminPeliculas';
import PeliculaFormPage from './pages/admin/PeliculaFormPage';
import AdminGeneros from './pages/admin/AdminGeneros';
import GeneroFormPage from './pages/admin/GeneroFormPage';
import AdminUsuarios from './pages/admin/AdminUsuarios';
import UsuarioFormPage from './pages/admin/UsuarioFormPage';

import './styles/index.css';
import './styles/home.css';
import './styles/auth.css';
import './styles/admin.css';

function App() {
  return (
    <Routes>
      {/* FrontOffice: parte pública */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/peliculas/:id" element={<MovieDetail />} />
        <Route path="/generos" element={<Genres />} />
        <Route path="/acceso-denegado" element={<AccesoDenegado />} />

        {/* Rutas para usuarios AUTENTICADOS */}
        <Route element={<ProtectedRoute />}>
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* BackOffice: rutas para usuarios AUTORIZADOS (admin) */}
      <Route element={<RoleRoute rolesPermitidos={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Admin />} />
          <Route path="peliculas" element={<AdminPeliculas />} />
          <Route path="peliculas/nueva" element={<PeliculaFormPage />} />
          <Route path="peliculas/:id/editar" element={<PeliculaFormPage />} />
          <Route path="generos" element={<AdminGeneros />} />
          <Route path="generos/nuevo" element={<GeneroFormPage />} />
          <Route path="generos/:id/editar" element={<GeneroFormPage />} />
          <Route path="usuarios" element={<AdminUsuarios />} />
          <Route path="usuarios/nuevo" element={<UsuarioFormPage />} />
          <Route path="usuarios/:id/editar" element={<UsuarioFormPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
