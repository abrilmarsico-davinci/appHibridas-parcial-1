import mongoose from 'mongoose';
import Movie from '../models/movie.js';
import Genre from '../models/genre.js';

class MovieController {
    // GET /api/movies -> todas las películas (BackOffice)
    // Filtros opcionales por query: ?active=true&genre=<id>&title=<texto>&year=<año>
    async getAll(req, res) {
        try {
            const { active, genre, title, year } = req.query;
            const filtro = {};

            if (active === 'true' || active === 'false') {
                filtro.active = active === 'true';
            }

            if (genre) {
                if (!mongoose.isValidObjectId(genre)) {
                    return res.status(400).json({
                        message: 'El parámetro "genre" debe ser un ID válido'
                    });
                }
                filtro.genre = genre;
            }

            if (year) {
                if (isNaN(Number(year))) {
                    return res.status(400).json({
                        message: 'El parámetro "year" debe ser un número'
                    });
                }
                filtro.releaseYear = Number(year);
            }

            let movies = await Movie.find(filtro)
                .populate('genre', 'name')
                .populate('createdBy', 'name email')
                .sort({ createdAt: -1 });

            if (title && title.trim() !== '') {
                const texto = title.trim().toLowerCase();
                movies = movies.filter((movie) => movie.title.toLowerCase().includes(texto));
            }

            res.json({
                message: 'success',
                data: movies
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener películas'
            });
        }
    }

    async getById(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: 'ID inválido'
                });
            }

            const movie = await Movie.findById(id)
                .populate('genre', 'name')
                .populate('createdBy', 'name email');

            if (!movie) {
                return res.status(404).json({
                    message: 'Película no encontrada'
                });
            }

            res.json({
                message: 'success',
                data: movie
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener película'
            });
        }
    }

    async create(req, res) {
        try {
            const { title, genre, releaseYear, synopsis, director, duration, rating, poster, backdrop, trailer, active } = req.body;

            // Validamos que el género exista antes de crear la película
            const genreExists = await Genre.findById(genre);
            if (!genreExists) {
                return res.status(404).json({
                    message: 'El género no existe',
                    errors: { genre: 'El género seleccionado no existe' }
                });
            }

            const movie = await Movie.create({
                title: title.trim(),
                genre,
                releaseYear,
                synopsis: synopsis ? synopsis.trim() : '',
                director: director.trim(),
                duration: duration ? duration : null,
                rating: rating !== undefined && rating !== '' ? rating : 0,
                poster: poster ? poster.trim() : '',
                backdrop: backdrop ? backdrop.trim() : '',
                trailer: trailer ? trailer.trim() : '',
                active: active !== undefined ? active : true,
                createdBy: req.user.id
            });

            res.status(201).json({
                message: 'Película creada correctamente',
                data: movie
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al crear película'
            });
        }
    }

    async update(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: 'ID inválido'
                });
            }

            const { title, genre, releaseYear, synopsis, director, duration, rating, poster, backdrop, trailer, active } = req.body;

            const genreExists = await Genre.findById(genre);
            if (!genreExists) {
                return res.status(404).json({
                    message: 'El género no existe',
                    errors: { genre: 'El género seleccionado no existe' }
                });
            }

            const updateData = {
                title: title.trim(),
                genre,
                releaseYear,
                synopsis: synopsis ? synopsis.trim() : '',
                director: director.trim(),
                duration: duration ? duration : null,
                rating: rating !== undefined && rating !== '' ? rating : 0,
                poster: poster ? poster.trim() : '',
                backdrop: backdrop ? backdrop.trim() : '',
                trailer: trailer ? trailer.trim() : ''
            };
            if (active !== undefined) updateData.active = active;

            const updatedMovie = await Movie.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            );

            if (!updatedMovie) {
                return res.status(404).json({
                    message: 'Película no encontrada'
                });
            }

            res.json({
                message: 'Película actualizada correctamente',
                data: updatedMovie
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al actualizar película'
            });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: 'ID inválido'
                });
            }

            const movie = await Movie.findByIdAndDelete(id);

            if (!movie) {
                return res.status(404).json({
                    message: 'Película no encontrada'
                });
            }

            res.json({
                message: 'Película eliminada correctamente'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al eliminar película'
            });
        }
    }
}

export default MovieController;
