import { Link } from 'react-router-dom';
import Poster from './Poster';
import RatingBadge from './RatingBadge';

function MovieCard({ movie }) {
    return (
        <Link to={`/peliculas/${movie._id}`} className="movie-card">
            <div className="movie-card-poster">
                <Poster src={movie.poster} titulo={movie.title} />
                <RatingBadge rating={movie.rating} />
                {/* Al pasar el mouse se muestra la sinopsis encima del póster */}
                {movie.synopsis && (
                    <div className="movie-card-overlay">
                        <p>{movie.synopsis}</p>
                        <span>Ver más →</span>
                    </div>
                )}
            </div>
            <div className="movie-card-body">
                <h3>{movie.title}</h3>
                <p className="movie-meta">
                    {movie.releaseYear} · {movie.genre?.name || 'Sin género'}
                </p>
                <p className="movie-director">{movie.director}</p>
            </div>
        </Link>
    );
}

export default MovieCard;
