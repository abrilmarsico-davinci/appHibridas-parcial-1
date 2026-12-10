import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { obtenerPeliculas, eliminarPelicula } from '../../service/api.js';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';

function AdminPeliculas() {
    const location = useLocation();
    const navigate = useNavigate();
    const [peliculas, setPeliculas] = useState([]);
    const [filtro, setFiltro] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);

    // Mensaje que llega desde el formulario al crear o editar
    const [aviso, setAviso] = useState({ tipo: 'success', texto: location.state?.mensaje || '' });

    // Película que se quiere eliminar (abre el modal de confirmación)
    const [aEliminar, setAEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    useEffect(() => {
        // Limpiamos el mensaje del historial para que no aparezca al recargar la página
        if (location.state?.mensaje) {
            navigate(location.pathname, { replace: true });
        }
    }, [location, navigate]);

    useEffect(() => {
        async function cargarPeliculas() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerPeliculas();
                setPeliculas(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarPeliculas();
    }, [recargar]);

    async function confirmarEliminar() {
        try {
            setEliminando(true);
            const response = await eliminarPelicula(aEliminar._id);
            setPeliculas(peliculas.filter((p) => p._id !== aEliminar._id));
            setAviso({ tipo: 'success', texto: response.message });
        } catch (error) {
            setAviso({ tipo: 'error', texto: error.message });
        } finally {
            setEliminando(false);
            setAEliminar(null);
        }
    }

    const texto = filtro.trim().toLowerCase();
    const lista = peliculas.filter((p) =>
        p.title.toLowerCase().includes(texto) || p.director.toLowerCase().includes(texto)
    );

    return (
        <section>
            <div className="page-header">
                <h1>Películas</h1>
                <Link to="/admin/peliculas/nueva" className="btn btn-primary">Nueva película</Link>
            </div>

            <Alert tipo={aviso.tipo} mensaje={aviso.texto} onCerrar={() => setAviso({ tipo: 'success', texto: '' })} />

            {cargando ? (
                <Loader texto="Cargando películas..." />
            ) : error ? (
                <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />
            ) : peliculas.length === 0 ? (
                <div className="empty-state">
                    <h3>No hay películas</h3>
                    <p>Creá la primera película del catálogo.</p>
                </div>
            ) : (
                <>
                    <input
                        type="search"
                        className="table-filter"
                        placeholder="Filtrar por título o director"
                        value={filtro}
                        onChange={(e) => setFiltro(e.target.value)}
                        aria-label="Filtrar películas"
                    />
                    <div className="table-wrapper">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th aria-label="Póster"></th>
                                    <th>Título</th>
                                    <th>Género</th>
                                    <th>Año</th>
                                    <th>Calificación</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {lista.map((pelicula) => (
                                    <tr key={pelicula._id}>
                                        <td className="celda-poster">
                                            {pelicula.poster ? (
                                                <img src={pelicula.poster} alt="" className="miniatura" loading="lazy" />
                                            ) : (
                                                <div className="miniatura miniatura-vacia">{pelicula.title.charAt(0)}</div>
                                            )}
                                        </td>
                                        <td><Link to={`/peliculas/${pelicula._id}`}>{pelicula.title}</Link></td>
                                        <td>{pelicula.genre?.name || '—'}</td>
                                        <td>{pelicula.releaseYear}</td>
                                        <td>{pelicula.rating}</td>
                                        <td>
                                            <span className={`badge ${pelicula.active ? 'badge-ok' : 'badge-muted'}`}>
                                                {pelicula.active ? 'Visible' : 'Oculta'}
                                            </span>
                                        </td>
                                        <td className="actions">
                                            <Link to={`/admin/peliculas/${pelicula._id}/editar`} className="btn btn-small btn-secondary">Editar</Link>
                                            <button type="button" className="btn btn-small btn-danger" onClick={() => setAEliminar(pelicula)}>
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {lista.length === 0 && <p className="table-empty">Ninguna película coincide con el filtro.</p>}
                    </div>
                </>
            )}

            <ConfirmModal
                abierto={Boolean(aEliminar)}
                titulo="Eliminar película"
                mensaje={`¿Seguro que querés eliminar "${aEliminar?.title}"? Esta acción no se puede deshacer.`}
                procesando={eliminando}
                onConfirmar={confirmarEliminar}
                onCancelar={() => setAEliminar(null)}
            />
        </section>
    );
}

export default AdminPeliculas;
