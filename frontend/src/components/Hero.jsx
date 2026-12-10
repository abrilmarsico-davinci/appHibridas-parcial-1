import { Link } from 'react-router-dom';
import RatingBadge from './RatingBadge';

// Banner con la película destacada del catálogo
function Hero({ movie }) {
    if (!movie) return null;

    return (
        <section
            className="hero"
            style={{ backgroundImage: movie.backdrop ? `url(${movie.backdrop})` : 'none' }}
        >
            <div className="hero-content">
                <span className="hero-etiqueta">Película destacada</span>
                <h1>{movie.title}</h1>
                <p className="hero-meta">
                    {movie.releaseYear} · {movie.genre?.name} · {movie.director}
                </p>
                <RatingBadge rating={movie.rating} grande />
                {movie.synopsis && <p className="hero-sinopsis">{movie.synopsis}</p>}
                <Link to={`/peliculas/${movie._id}`} className="btn btn-primary btn-hero">
                    {movie.trailer ? '▶ Ver tráiler y detalle' : 'Ver detalle'}
                </Link>
            </div>
        </section>
    );
}

export default Hero;
