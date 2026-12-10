import { useState, useEffect } from 'react';
import { obtenerPeliculas, obtenerGeneros } from '../service/api.js';
import MovieCard from '../components/MovieCard';
import Hero from '../components/Hero';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

// FrontOffice: catálogo público de películas
function Home() {
    const [peliculas, setPeliculas] = useState([]);
    const [generos, setGeneros] = useState([]);

    // Filtros
    const [texto, setTexto] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [generoSeleccionado, setGeneroSeleccionado] = useState('');

    // Estados de interfaz
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [errorGeneros, setErrorGeneros] = useState('');
    const [recargar, setRecargar] = useState(0);

    // Los géneros se cargan una sola vez para el filtro
    useEffect(() => {
        async function cargarGeneros() {
            try {
                const response = await obtenerGeneros(true);
                setGeneros(response.data);
            } catch (error) {
                setErrorGeneros(error.message);
            }
        }
        cargarGeneros();
    }, []);

    // Las películas se vuelven a pedir cada vez que cambia un filtro
    useEffect(() => {
        async function cargarPeliculas() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerPeliculas({
                    active: true,
                    genre: generoSeleccionado,
                    title: busqueda
                });
                setPeliculas(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarPeliculas();
    }, [busqueda, generoSeleccionado, recargar]);

    function buscar(event) {
        event.preventDefault();
        setBusqueda(texto.trim());
    }

    function limpiarFiltros() {
        setTexto('');
        setBusqueda('');
        setGeneroSeleccionado('');
    }

    const hayFiltros = busqueda || generoSeleccionado;

    // La destacada es la de mejor puntaje que tenga imagen de fondo (solo sin filtros)
    const conFondo = peliculas.filter((p) => p.backdrop);
    const destacada = !hayFiltros && conFondo.length > 0
        ? conFondo.reduce((mejor, p) => (p.rating > mejor.rating ? p : mejor))
        : null;

    return (
        <section>
            {!cargando && !error && <Hero movie={destacada} />}

            <div className="page-header">
                <div>
                    <h1>Catálogo de películas</h1>
                    <p className="subtitle">Explorá las películas y filtralas por título o género.</p>
                </div>
            </div>

            <form className="filters" onSubmit={buscar}>
                <input
                    type="search"
                    placeholder="Buscar por título"
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    aria-label="Buscar por título"
                />
                <button type="submit" className="btn btn-primary">Buscar</button>
                {hayFiltros && (
                    <button type="button" className="btn btn-secondary" onClick={limpiarFiltros}>
                        Limpiar filtros
                    </button>
                )}
            </form>
            {/* Géneros como botones: un clic filtra, otro clic en el mismo lo quita */}
            <div className="genre-chips" role="group" aria-label="Filtrar por género">
                <button
                    type="button"
                    className={`chip ${generoSeleccionado === '' ? 'chip-activo' : ''}`}
                    onClick={() => setGeneroSeleccionado('')}
                >
                    Todos
                </button>
                {generos.map((genero) => (
                    <button
                        type="button"
                        key={genero._id}
                        className={`chip ${generoSeleccionado === genero._id ? 'chip-activo' : ''}`}
                        onClick={() => setGeneroSeleccionado(generoSeleccionado === genero._id ? '' : genero._id)}
                    >
                        {genero.name}
                    </button>
                ))}
            </div>
            {errorGeneros && <p className="field-error">No se pudieron cargar los géneros: {errorGeneros}</p>}

            {cargando ? (
                <Loader texto="Cargando películas..." />
            ) : error ? (
                <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />
            ) : peliculas.length === 0 ? (
                <div className="empty-state">
                    <h3>{hayFiltros ? 'No hay resultados' : 'Todavía no hay películas'}</h3>
                    <p>{hayFiltros ? 'Probá con otra búsqueda o quitá los filtros.' : 'Cuando se carguen películas van a aparecer acá.'}</p>
                </div>
            ) : (
                <>
                    <p className="result-count">{peliculas.length} película(s)</p>
                    <div className="movie-grid">
                        {peliculas.map((movie) => (
                            <MovieCard key={movie._id} movie={movie} />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}

export default Home;
