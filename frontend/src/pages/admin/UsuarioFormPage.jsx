import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerUsuario, crearUsuario, actualizarUsuario } from '../../service/api.js';
import { useAuth } from '../../context/AuthContext';
import UserForm from '../../components/UserForm';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';

// Crear: /admin/usuarios/nuevo  ·  Editar: /admin/usuarios/:id/editar
function UsuarioFormPage() {
    const { id } = useParams();
    const esEdicion = Boolean(id);
    const navigate = useNavigate();
    const { user } = useAuth();

    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(esEdicion);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);

    useEffect(() => {
        if (!esEdicion) return;

        async function cargarUsuario() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerUsuario(id);
                setUsuario(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarUsuario();
    }, [id, esEdicion, recargar]);

    async function guardar(datos) {
        const response = esEdicion ? await actualizarUsuario(id, datos) : await crearUsuario(datos);
        navigate('/admin/usuarios', { state: { mensaje: response.message } });
    }

    return (
        <section>
            <div className="page-header">
                <h1>{esEdicion ? 'Editar usuario' : 'Nuevo usuario'}</h1>
                <Link to="/admin/usuarios" className="back-link">← Volver al listado</Link>
            </div>

            {cargando ? (
                <Loader />
            ) : error ? (
                <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />
            ) : (
                <UserForm
                    usuario={usuario}
                    esUsuarioActual={esEdicion && id === user?.id}
                    onGuardar={guardar}
                    onCancelar={() => navigate('/admin/usuarios')}
                />
            )}
        </section>
    );
}

export default UsuarioFormPage;
