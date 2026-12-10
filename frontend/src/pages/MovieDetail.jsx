import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtenerPelicula } from '../service/api.js';
import { useAuth } from '../context/AuthContext';
import Poster from '../components/Poster';
import RatingBadge from '../components/RatingBadge';
import { obtenerIdYoutube } from '../utils/youtube';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

function MovieDetail() {
    const { id } = useParams();
    const { esAdmin } = useAuth();
    const [movie, setMovie] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);

    useEffect(() => {
        async function cargarPelicula() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerPelicula(id);
                setMovie(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarPelicula();
    }, [id, recargar]);

    if (cargando) {
        return <Loader texto="Cargando película..." />;
    }

    // Las películas ocultas solo las puede ver un administrador
    if (error || (!movie.active && !esAdmin)) {
        return (
            <section>
                <ErrorMessage
                    mensaje={error || 'Esta película no está disponible.'}
                    onReintentar={error ? () => setRecargar(recargar + 1) : null}
                />
                <Link to="/" className="btn btn-secondary">Volver al catálogo</Link>
            </section>
        );
    }

    const idTrailer = obtenerIdYoutube(movie.trailer);

    return (
        <section className="movie-detail">
            <Link to="/" className="back-link">← Volver al catálogo</Link>

            {/* Cabecera con la imagen de fondo de la película */}
            <div
                className={`detail-hero ${movie.backdrop ? 'detail-hero-con-fondo' : ''}`}
                style={{ backgroundImage: movie.backdrop ? `url(${movie.backdrop})` : 'none' }}
            >
                <div className="detail-hero-contenido">
                    <Poster src={movie.poster} titulo={movie.title} grande />

                    <div className="detail-info">
                        <h1>{movie.title}</h1>
                        <p className="detail-meta">
                            {movie.releaseYear}
                            {movie.duration ? ` · ${Math.floor(movie.duration / 60)} h ${movie.duration % 60} min` : ''}
                            {' · '}{movie.genre?.name || 'Sin género'}
                        </p>
                        <RatingBadge rating={movie.rating} grande />

                        <dl className="detail-list">
                            <dt>Dirección</dt>
                            <dd>{movie.director}</dd>
                            <dt>Sinopsis</dt>
                            <dd>{movie.synopsis || 'Esta película todavía no tiene sinopsis.'}</dd>
                        </dl>

                        <div className="detail-acciones">
                            {idTrailer && (
                                <a href="#trailer" className="btn btn-primary">▶ Ver tráiler</a>
                            )}
                            {esAdmin && (
                                <Link to={`/admin/peliculas/${movie._id}/editar`} className="btn btn-outline-light">
                                    Editar película
                                </Link>
                            )}
                        </div>

                        {!movie.active && <p className="badge badge-muted">No visible en el catálogo</p>}
                    </div>
                </div>
            </div>

            {movie.cast?.length > 0 && (
                <div className="reparto">
                    <h2>Reparto principal</h2>
                    <ul className="reparto-lista">
                        {movie.cast.map((actor) => (
                            <li key={actor.name} className="actor">
                                {actor.photo ? (
                                    <img src={actor.photo} alt={actor.name} loading="lazy" />
                                ) : (
                                    <div className="actor-sin-foto">{actor.name.charAt(0)}</div>
                                )}
                                <strong>{actor.name}</strong>
                                {actor.character && <span>{actor.character}</span>}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {idTrailer && (
                <div className="trailer" id="trailer">
                    <h2>Tráiler</h2>
                    <div className="trailer-video">
                        <iframe
                            src={`https://www.youtube-nocookie.com/embed/${idTrailer}`}
                            title={`Tráiler de ${movie.title}`}
                            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                </div>
            )}
        </section>
    );
}

export default MovieDetail;
