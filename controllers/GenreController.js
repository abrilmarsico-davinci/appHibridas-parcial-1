import mongoose from 'mongoose';
import Genre from '../models/Genre.js';
import Movie from '../models/Movie.js';

class GenreController {
    async getAll(req, res) {
        try {
            const genres = await Genre.find({ active: true })
                .select('name description createdAt');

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

    async create(req, res) {
        try {
            const { name, description } = req.body;

            if (!name || typeof name != 'string' || !name.trim()) {
                return res.status(400).json({
                    message: 'El nombre del género es obligatorio'
                });
            }

            // Verificamos que no exista otro género con el mismo nombre (sin importar mayúsculas)
            const genres = await Genre.find();
            const existingGenre = genres.find(
                (genre) => genre.name.toLowerCase() === name.trim().toLowerCase()
            );

            if (existingGenre) {
                return res.status(400).json({
                    message: 'El género ya existe'
                });
            }

            const genre = await Genre.create({
                name: name.trim(),
                description: description ? description.trim() : ''
            });

            res.status(201).json({
                message: 'success',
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

            const updateData = {};
            if (name) updateData.name = name.trim();
            if (description !== undefined) updateData.description = description.trim();
            if (active !== undefined) updateData.active = active;

            if (Object.keys(updateData).length === 0) {
                return res.status(400).json({
                    message: 'Proporcione al menos un campo para actualizar'
                });
            }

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
                message: 'success',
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
            const moviesWithGenre = await Movie.find({ genre: id });

            if (moviesWithGenre.length > 0) {
                return res.status(400).json({
                    message: `No se puede eliminar el género. Hay ${moviesWithGenre.length} película(s) asociada(s)`
                });
            }

            const genre = await Genre.findByIdAndDelete(id);

            if (!genre) {
                return res.status(404).json({
                    message: 'Género no encontrado'
                });
            }

            res.json({
                message: 'success'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al eliminar el género'
            });
        }
    }

    async searchByName(req, res) {
        try {
            const { name } = req.query;

            if (!name || name.trim() === '') {
                return res.status(400).json({
                    message: 'El parámetro "name" es obligatorio'
                });
            }

            const genres = await Genre.find({ active: true });
            const result = genres.filter(
                (genre) => genre.name.toLowerCase().includes(name.trim().toLowerCase())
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

    async filterByActive(req, res) {
        try {
            const { active } = req.query;

            if (active === undefined) {
                return res.status(400).json({
                    message: 'El parámetro "active" es obligatorio (true o false)'
                });
            }

            const isActive = active === 'true';
            const genres = await Genre.find({ active: isActive });

            res.json({
                message: 'success',
                data: genres
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error en el filtro'
            });
        }
    }
}

export default GenreController;
