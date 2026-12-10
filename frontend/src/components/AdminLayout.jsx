import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// BackOffice: menú lateral + página actual
function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function cerrarSesion() {
        logout();
        navigate('/');
    }

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <Link to="/admin" className="admin-brand">Panel de administración</Link>
                <nav>
                    <Link to="/admin">Resumen</Link>
                    <Link to="/admin/peliculas">Películas</Link>
                    <Link to="/admin/generos">Géneros</Link>
                    <Link to="/admin/usuarios">Usuarios</Link>
                </nav>
                <div className="admin-sidebar-footer">
                    <span>{user?.name}</span>
                    <Link to="/">Ver sitio público</Link>
                    <button type="button" className="btn btn-outline" onClick={cerrarSesion}>Cerrar sesión</button>
                </div>
            </aside>
            <main className="admin-content">
                <Outlet />
            </main>
        </div>
    );
}

export default AdminLayout;
