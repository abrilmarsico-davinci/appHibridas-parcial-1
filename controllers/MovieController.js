import mongoose from 'mongoose';
import Movie from '../models/Movie.js';
import Genre from '../models/Genre.js';

class MovieController {
    async getAll(req, res) {
        try {
            const movies = await Movie.find()
                .populate('genre', 'name')
                .populate('createdBy', 'name email');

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
            const { title, genre, releaseYear, synopsis, director, rating, poster } = req.body;

            if (!title || !genre || !releaseYear || !director) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (title, genre, releaseYear, director)'
                });
            }

            if (!mongoose.isValidObjectId(genre)) {
                return res.status(400).json({
                    message: 'El identificador de género no es válido'
                });
            }

            // Validamos que el género exista antes de crear la película
            const genreExists = await Genre.findById(genre);
            if (!genreExists) {
                return res.status(404).json({
                    message: 'El género no existe'
                });
            }

            const movie = await Movie.create({
                title,
                genre,
                releaseYear,
                synopsis,
                director,
                rating,
                poster,
                createdBy: req.user.id
            });

            res.status(201).json({
                message: 'success',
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

            const movie = await Movie.findById(id);

            if (!movie) {
                return res.status(404).json({
                    message: 'Película no encontrada'
                });
            }

            // Solo el usuario que creó la película puede modificarla
            if (movie.createdBy.toString() !== req.user.id) {
                return res.status(403).json({
                    message: 'No tienes permiso para actualizar esta película'
                });
            }

            const { title, genre, releaseYear, synopsis, director, rating, poster } = req.body;
            const updateData = {};

            if (title) updateData.title = title;
            if (releaseYear) updateData.releaseYear = releaseYear;
            if (synopsis !== undefined) updateData.synopsis = synopsis;
            if (director) updateData.director = director;
            if (rating !== undefined) updateData.rating = rating;
            if (poster) updateData.poster = poster;

            if (genre) {
                if (!mongoose.isValidObjectId(genre)) {
                    return res.status(400).json({
                        message: 'El identificador de género no es válido'
                    });
                }
                const genreExists = await Genre.findById(genre);
                if (!genreExists) {
                    return res.status(404).json({
                        message: 'El género no existe'
                    });
                }
                updateData.genre = genre;
            }

            const updatedMovie = await Movie.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            );

            res.json({
                message: 'success',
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

            const movie = await Movie.findById(id);

            if (!movie) {
                return res.status(404).json({
                    message: 'Película no encontrada'
                });
            }

            // Solo el usuario que creó la película puede eliminarla
            if (movie.createdBy.toString() !== req.user.id) {
                return res.status(403).json({
                    message: 'No tienes permiso para eliminar esta película'
                });
            }

            await Movie.findByIdAndDelete(id);

            res.json({
                message: 'success'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al eliminar película'
            });
        }
    }

    async searchByTitle(req, res) {
        try {
            const { title } = req.query;

            if (!title || title.trim() === '') {
                return res.status(400).json({
                    message: 'El parámetro "title" es obligatorio'
                });
            }

            const movies = await Movie.find().populate('genre', 'name');
            const result = movies.filter(
                (movie) => movie.title.toLowerCase().includes(title.trim().toLowerCase())
            );

            res.json({
                message: 'success',
                data: result
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error en la búsqueda'
            });
        }
    }

    async filterByYear(req, res) {
        try {
            const { year } = req.query;

            if (!year || isNaN(Number(year))) {
                return res.status(400).json({
                    message: 'El parámetro "year" es obligatorio y debe ser un número'
                });
            }

            const movies = await Movie.find({ releaseYear: Number(year) })
                .populate('genre', 'name')
                .sort({ title: 1 });

            res.json({
                message: 'success',
                data: movies
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error en el filtro'
            });
        }
    }

    async filterByGenre(req, res) {
        try {
            const { genre } = req.query;

            if (!genre || !mongoose.isValidObjectId(genre)) {
                return res.status(400).json({
                    message: 'El parámetro "genre" debe ser un ID válido'
                });
            }

            const movies = await Movie.find({ genre })
                .populate('genre', 'name')
                .sort({ title: 1 });

            res.json({
                message: 'success',
                data: movies
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error en el filtro'
            });
        }
    }
}

export default MovieController;
