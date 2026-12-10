import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { obtenerUsuarios, eliminarUsuario } from '../../service/api.js';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';

function AdminUsuarios() {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);
    const [aviso, setAviso] = useState({ tipo: 'success', texto: location.state?.mensaje || '' });
    const [aEliminar, setAEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    useEffect(() => {
        if (location.state?.mensaje) {
            navigate(location.pathname, { replace: true });
        }
    }, [location, navigate]);

    useEffect(() => {
        async function cargarUsuarios() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerUsuarios();
                setUsuarios(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarUsuarios();
    }, [recargar]);

    async function confirmarEliminar() {
        try {
            setEliminando(true);
            const response = await eliminarUsuario(aEliminar._id);
            setUsuarios(usuarios.filter((u) => u._id !== aEliminar._id));
            setAviso({ tipo: 'success', texto: response.message });
        } catch (error) {
            setAviso({ tipo: 'error', texto: error.message });
        } finally {
            setEliminando(false);
            setAEliminar(null);
        }
    }

    return (
        <section>
            <div className="page-header">
                <h1>Usuarios</h1>
                <Link to="/admin/usuarios/nuevo" className="btn btn-primary">Nuevo usuario</Link>
            </div>

            <Alert tipo={aviso.tipo} mensaje={aviso.texto} onCerrar={() => setAviso({ tipo: 'success', texto: '' })} />

            {cargando ? (
                <Loader texto="Cargando usuarios..." />
            ) : error ? (
                <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />
            ) : (
                <div className="table-wrapper">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Email</th>
                                <th>Rol</th>
                                <th>Alta</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map((usuario) => {
                                const esYo = usuario._id === user?.id;
                                return (
                                    <tr key={usuario._id}>
                                        <td>{usuario.name}{esYo && ' (vos)'}</td>
                                        <td>{usuario.email}</td>
                                        <td>
                                            <span className={`badge ${usuario.role === 'admin' ? 'badge-ok' : 'badge-muted'}`}>
                                                {usuario.role === 'admin' ? 'Administrador' : 'Usuario'}
                                            </span>
                                        </td>
                                        <td>{new Date(usuario.createdAt).toLocaleDateString('es-AR')}</td>
                                        <td className="actions">
                                            <Link to={`/admin/usuarios/${usuario._id}/editar`} className="btn btn-small btn-secondary">Editar</Link>
                                            {!esYo && (
                                                <button type="button" className="btn btn-small btn-danger" onClick={() => setAEliminar(usuario)}>
                                                    Eliminar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <ConfirmModal
                abierto={Boolean(aEliminar)}
                titulo="Eliminar usuario"
                mensaje={`¿Seguro que querés eliminar a ${aEliminar?.name} (${aEliminar?.email})?`}
                procesando={eliminando}
                onConfirmar={confirmarEliminar}
                onCancelar={() => setAEliminar(null)}
            />
        </section>
    );
}

export default AdminUsuarios;
