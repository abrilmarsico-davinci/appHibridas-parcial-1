import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ejemplo: rolesPermitidos = ['admin']
function RoleRoute({ rolesPermitidos }) {
    const { user, autenticado } = useAuth();
    const location = useLocation();

    // Verificamos AUTENTICACIÓN: quién soy
    if (!autenticado) {
        return <Navigate to='/login' replace state={{ from: location }} />;
    }

    // Verificamos AUTORIZACIÓN: qué puedo hacer
    if (!rolesPermitidos.includes(user?.role)) {
        return <Navigate to='/acceso-denegado' replace />;
    }

    return <Outlet />;
}

export default RoleRoute;
