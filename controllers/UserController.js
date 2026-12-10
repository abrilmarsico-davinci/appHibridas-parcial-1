import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Movie from '../models/movie.js';

class UserController {
    async getAll(req, res) {
        try {
            const users = await User.find().select('-password').sort({ createdAt: -1 });

            res.json({
                message: 'success',
                data: users
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener los usuarios'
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

            const user = await User.findById(id).select('-password');

            if (!user) {
                return res.status(404).json({
                    message: 'Usuario no encontrado'
                });
            }

            res.json({
                message: 'success',
                data: user
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al obtener el usuario'
            });
        }
    }

    async create(req, res) {
        try {
            const { name, email, password, role } = req.body;

            const exists = await User.findOne({ email: email.toLowerCase().trim() });
            if (exists) {
                return res.status(409).json({
                    message: 'El usuario ya existe',
                    errors: { email: 'Ya existe un usuario con ese email' }
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = await User.create({
                name: name.trim(),
                email,
                password: hashedPassword,
                role: role || 'user'
            });

            res.status(201).json({
                message: 'Usuario creado correctamente',
                data: {
                    id: newUser._id,
                    name: newUser.name,
                    email: newUser.email,
                    role: newUser.role
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al crear el usuario'
            });
        }
    }

    async update(req, res) {
        try {
            const { id } = req.params;
            const { name, email, password, role } = req.body;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: 'ID inválido'
                });
            }

            // El email no puede estar usado por otro usuario
            const emailEnUso = await User.findOne({ email: email.toLowerCase().trim(), _id: { $ne: id } });
            if (emailEnUso) {
                return res.status(409).json({
                    message: 'El email ya está en uso',
                    errors: { email: 'Ya existe un usuario con ese email' }
                });
            }

            // Un administrador no puede quitarse a sí mismo el rol
            if (id === req.user.id && role && role !== 'admin') {
                return res.status(400).json({
                    message: 'No podés quitarte el rol de administrador',
                    errors: { role: 'No podés quitarte el rol de administrador' }
                });
            }

            const data = {
                name: name.trim(),
                email: email.toLowerCase().trim()
            };

            if (role) {
                data.role = role;
            }

            // La contraseña solo se cambia si se envía una nueva
            if (password) {
                data.password = await bcrypt.hash(password, 10);
            }

            const user = await User.findByIdAndUpdate(id, data, { new: true, runValidators: true })
                .select('-password');

            if (!user) {
                return res.status(404).json({
                    message: 'Usuario no encontrado'
                });
            }

            res.json({
                message: 'Usuario actualizado correctamente',
                data: user
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al actualizar el usuario'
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

            if (id === req.user.id) {
                return res.status(400).json({
                    message: 'No podés eliminar tu propio usuario'
                });
            }

            // Si el usuario cargó películas no se puede eliminar (createdBy es obligatorio)
            const cantidad = await Movie.countDocuments({ createdBy: id });
            if (cantidad > 0) {
                return res.status(400).json({
                    message: `No se puede eliminar: el usuario cargó ${cantidad} película(s)`
                });
            }

            const user = await User.findByIdAndDelete(id);

            if (!user) {
                return res.status(404).json({
                    message: 'Usuario no encontrado'
                });
            }

            res.json({
                message: 'Usuario eliminado correctamente'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error al eliminar el usuario'
            });
        }
    }
}

export default UserController;
