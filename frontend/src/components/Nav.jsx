import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Nav() {
    const { user, autenticado, esAdmin, logout } = useAuth();
    const navigate = useNavigate();

    function cerrarSesion() {
        logout();
        navigate('/');
    }

    return (
        <header className="navbar">
            <Link to="/" className="navbar-brand">Películas App</Link>

            <nav className="navbar-links">
                <Link to="/">Catálogo</Link>
                <Link to="/generos">Géneros</Link>
                {autenticado && <Link to="/perfil">Mi perfil</Link>}
                {esAdmin && <Link to="/admin">Administración</Link>}
            </nav>

            <div className="navbar-right">
                {autenticado ? (
                    <>
                        <span>Hola, {user.name}</span>
                        <button type="button" onClick={cerrarSesion} className="btn btn-outline">
                            Cerrar sesión
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-outline">Iniciar sesión</Link>
                        <Link to="/register" className="btn btn-primary">Registrarse</Link>
                    </>
                )}
            </div>
        </header>
    );
}

export default Nav;
