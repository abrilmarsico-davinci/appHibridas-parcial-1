import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { obtenerPeliculas, obtenerGeneros, obtenerUsuarios } from '../../service/api.js';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';

// BackOffice: resumen con los totales de cada entidad
function Admin() {
    const [peliculas, setPeliculas] = useState([]);
    const [generos, setGeneros] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);

    useEffect(() => {
        async function cargarResumen() {
            try {
                setCargando(true);
                setError('');
                const resPeliculas = await obtenerPeliculas();
                const resGeneros = await obtenerGeneros();
                const resUsuarios = await obtenerUsuarios();
                setPeliculas(resPeliculas.data);
                setGeneros(resGeneros.data);
                setUsuarios(resUsuarios.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarResumen();
    }, [recargar]);

    if (cargando) return <Loader texto="Cargando resumen..." />;
    if (error) return <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />;

    return (
        <section>
            <div className="page-header">
                <h1>Resumen</h1>
            </div>

            <div className="stats">
                <Link to="/admin/peliculas" className="stat">
                    <span className="stat-number">{peliculas.length}</span>
                    <span>Películas ({peliculas.filter((p) => !p.active).length} ocultas)</span>
                </Link>
                <Link to="/admin/generos" className="stat">
                    <span className="stat-number">{generos.length}</span>
                    <span>Géneros ({generos.filter((g) => !g.active).length} inactivos)</span>
                </Link>
                <Link to="/admin/usuarios" className="stat">
                    <span className="stat-number">{usuarios.length}</span>
                    <span>Usuarios ({usuarios.filter((u) => u.role === 'admin').length} admin)</span>
                </Link>
            </div>

            <div className="card">
                <div className="card-header-row">
                    <h2>Últimas películas cargadas</h2>
                    <Link to="/admin/peliculas/nueva" className="btn btn-primary">Nueva película</Link>
                </div>
                {peliculas.length === 0 ? (
                    <p>Todavía no hay películas.</p>
                ) : (
                    <ul className="simple-list">
                        {peliculas.slice(0, 5).map((pelicula) => (
                            <li key={pelicula._id}>
                                <Link to={`/admin/peliculas/${pelicula._id}/editar`}>{pelicula.title}</Link>
                                <span>{pelicula.releaseYear} · {pelicula.genre?.name || 'Sin género'}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}

export default Admin;
