import mongoose from 'mongoose';
import Genre from '../models/genre.js';
import Movie from '../models/movie.js';

class GenreController {
    // GET /api/genres -> todos los géneros (BackOffice)
    // Filtros opcionales por query: ?active=true&name=<texto>
    async getAll(req, res) {
        try {
            const { active, name } = req.query;
            const filtro = {};

            if (active === 'true' || active === 'false') {
                filtro.active = active === 'true';
            }

            let genres = await Genre.find(filtro).sort({ name: 1 });

            if (name && name.trim() !== '') {
                const texto = name.trim().toLowerCase();
                genres = genres.filter((genre) => genre.name.toLowerCase().includes(texto));
            }

            res.json({
                message: 'success',
                data: genres
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener los géneros'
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

            const genre = await Genre.findById(id);

            if (!genre) {
                return res.status(404).json({
                    message: 'Género no encontrado'
                });
            }

            res.json({
                message: 'success',
                data: genre
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener el género'
            });
        }
    }

    // GET /api/genres/:id/movies -> películas visibles de un género
    async getMovies(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: 'ID inválido'
                });
            }

            const movies = await Movie.find({ genre: id, active: true })
                .populate('genre', 'name')
                .sort({ title: 1 });

            res.json({
                message: 'success',
                data: movies
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener las películas del género'
            });
        }
    }

    async create(req, res) {
        try {
            const { name, description, active } = req.body;

            // Verificamos que no exista otro género con el mismo nombre (sin importar mayúsculas)
            const genres = await Genre.find();
            const existingGenre = genres.find(
                (genre) => genre.name.toLowerCase() === name.trim().toLowerCase()
            );

            if (existingGenre) {
                return res.status(409).json({
                    message: 'El género ya existe',
                    errors: { name: 'Ya existe un género con ese nombre' }
                });
            }

            const genre = await Genre.create({
                name: name.trim(),
                description: description ? description.trim() : '',
                active: active !== undefined ? active : true
            });

            res.status(201).json({
                message: 'Género creado correctamente',
                data: genre
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al crear el género'
            });
        }
    }

    async update(req, res) {
        try {
            const { id } = req.params;
            const { name, description, active } = req.body;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: 'ID inválido'
                });
            }

            // El nuevo nombre no puede repetirse con el de otro género
            const genres = await Genre.find({ _id: { $ne: id } });
            const existingGenre = genres.find(
                (genre) => genre.name.toLowerCase() === name.trim().toLowerCase()
            );

            if (existingGenre) {
                return res.status(409).json({
                    message: 'El género ya existe',
                    errors: { name: 'Ya existe un género con ese nombre' }
                });
            }

            const updateData = {
                name: name.trim(),
                description: description ? description.trim() : ''
            };
            if (active !== undefined) updateData.active = active;

            const genre = await Genre.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            );

            if (!genre) {
                return res.status(404).json({
                    message: 'Género no encontrado'
                });
            }

            res.json({
                message: 'Género actualizado correctamente',
                data: genre
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al actualizar el género'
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

            // No permitimos borrar un género que tenga películas asociadas
            const cantidad = await Movie.countDocuments({ genre: id });

            if (cantidad > 0) {
                return res.status(400).json({
                    message: `No se puede eliminar el género. Hay ${cantidad} película(s) asociada(s)`
                });
            }

            const genre = await Genre.findByIdAndDelete(id);

            if (!genre) {
                return res.status(404).json({
                    message: 'Género no encontrado'
                });
            }

            res.json({
                message: 'Género eliminado correctamente'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al eliminar el género'
            });
        }
    }
}

export default GenreController;
