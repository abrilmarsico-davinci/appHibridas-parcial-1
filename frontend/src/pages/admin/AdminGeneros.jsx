import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { obtenerGeneros, eliminarGenero } from '../../service/api.js';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';

function AdminGeneros() {
    const location = useLocation();
    const navigate = useNavigate();
    const [generos, setGeneros] = useState([]);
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
        async function cargarGeneros() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerGeneros();
                setGeneros(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarGeneros();
    }, [recargar]);

    async function confirmarEliminar() {
        try {
            setEliminando(true);
            const response = await eliminarGenero(aEliminar._id);
            setGeneros(generos.filter((g) => g._id !== aEliminar._id));
            setAviso({ tipo: 'success', texto: response.message });
        } catch (error) {
            // Por ejemplo: el género tiene películas asociadas
            setAviso({ tipo: 'error', texto: error.message });
        } finally {
            setEliminando(false);
            setAEliminar(null);
        }
    }

    return (
        <section>
            <div className="page-header">
                <h1>Géneros</h1>
                <Link to="/admin/generos/nuevo" className="btn btn-primary">Nuevo género</Link>
            </div>

            <Alert tipo={aviso.tipo} mensaje={aviso.texto} onCerrar={() => setAviso({ tipo: 'success', texto: '' })} />

            {cargando ? (
                <Loader texto="Cargando géneros..." />
            ) : error ? (
                <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />
            ) : generos.length === 0 ? (
                <div className="empty-state">
                    <h3>No hay géneros</h3>
                    <p>Creá un género para poder cargar películas.</p>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Descripción</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {generos.map((genero) => (
                                <tr key={genero._id}>
                                    <td>{genero.name}</td>
                                    <td className="cell-text">{genero.description || '—'}</td>
                                    <td>
                                        <span className={`badge ${genero.active ? 'badge-ok' : 'badge-muted'}`}>
                                            {genero.active ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td className="actions">
                                        <Link to={`/admin/generos/${genero._id}/editar`} className="btn btn-small btn-secondary">Editar</Link>
                                        <button type="button" className="btn btn-small btn-danger" onClick={() => setAEliminar(genero)}>
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <ConfirmModal
                abierto={Boolean(aEliminar)}
                titulo="Eliminar género"
                mensaje={`¿Seguro que querés eliminar "${aEliminar?.name}"? Solo se puede eliminar si no tiene películas asociadas.`}
                procesando={eliminando}
                onConfirmar={confirmarEliminar}
                onCancelar={() => setAEliminar(null)}
            />
        </section>
    );
}

export default AdminGeneros;
