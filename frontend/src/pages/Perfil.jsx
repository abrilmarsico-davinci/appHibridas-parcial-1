import { useState, useEffect } from 'react';
import { obtenerPerfil } from '../service/api.js';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

// Página privada: solo con sesión iniciada (ProtectedRoute)
function Perfil() {
    const [perfil, setPerfil] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);

    useEffect(() => {
        async function cargarPerfil() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerPerfil();
                setPerfil(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarPerfil();
    }, [recargar]);

    if (cargando) return <Loader texto="Cargando perfil..." />;
    if (error) return <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />;

    return (
        <section>
            <div className="page-header">
                <h1>Mi perfil</h1>
            </div>

            <div className="card profile-card">
                <dl className="detail-list">
                    <dt>Nombre</dt>
                    <dd>{perfil.name}</dd>
                    <dt>Email</dt>
                    <dd>{perfil.email}</dd>
                    <dt>Rol</dt>
                    <dd>{perfil.role === 'admin' ? 'Administrador' : 'Usuario'}</dd>
                    <dt>Miembro desde</dt>
                    <dd>{new Date(perfil.createdAt).toLocaleDateString('es-AR')}</dd>
                </dl>
            </div>
        </section>
    );
}

export default Perfil;
