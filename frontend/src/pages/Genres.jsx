import { useState, useEffect } from 'react';
import { obtenerGeneros, obtenerPeliculasDeGenero } from '../service/api.js';
import MovieCard from '../components/MovieCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

// FrontOffice: listado de géneros; al elegir uno se muestran sus películas
function Genres() {
    const [generos, setGeneros] = useState([]);
    const [seleccionado, setSeleccionado] = useState(null);
    const [peliculas, setPeliculas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [cargandoPeliculas, setCargandoPeliculas] = useState(false);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);

    useEffect(() => {
        async function cargarGeneros() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerGeneros(true);
                setGeneros(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarGeneros();
    }, [recargar]);

    useEffect(() => {
        if (!seleccionado) return;

        async function cargarPeliculas() {
            try {
                setCargandoPeliculas(true);
                const response = await obtenerPeliculasDeGenero(seleccionado._id);
                setPeliculas(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargandoPeliculas(false);
            }
        }
        cargarPeliculas();
    }, [seleccionado]);

    if (cargando) return <Loader texto="Cargando géneros..." />;
    if (error) return <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />;

    return (
        <section>
            <div className="page-header">
                <div>
                    <h1>Géneros</h1>
                    <p className="subtitle">Elegí un género para ver sus películas.</p>
                </div>
            </div>

            {generos.length === 0 ? (
                <div className="empty-state"><h3>Todavía no hay géneros</h3></div>
            ) : (
                <div className="genre-grid">
                    {generos.map((genero) => (
                        <button
                            type="button"
                            key={genero._id}
                            className={`genre-card ${seleccionado?._id === genero._id ? 'genre-card-activo' : ''}`}
                            onClick={() => setSeleccionado(genero)}
                        >
                            <h3>{genero.name}</h3>
                            <p>{genero.description || 'Sin descripción'}</p>
                        </button>
                    ))}
                </div>
            )}

            {seleccionado && (
                <div className="genre-movies">
                    <h2>Películas de {seleccionado.name}</h2>
                    {cargandoPeliculas ? (
                        <Loader texto="Cargando películas..." />
                    ) : peliculas.length === 0 ? (
                        <p className="subtitle">Este género todavía no tiene películas.</p>
                    ) : (
                        <div className="movie-grid">
                            {peliculas.map((movie) => (
                                <MovieCard key={movie._id} movie={movie} />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default Genres;
