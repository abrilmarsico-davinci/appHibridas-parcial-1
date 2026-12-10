import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const SECRET_KEY = process.env.SECRET_KEY;

class AuthController {
    async register(req, res) {
        try {
            const { name, email, password } = req.body;

            const exists = await User.findOne({ email: email.toLowerCase().trim() });
            if (exists) {
                return res.status(409).json({
                    message: 'El usuario ya existe',
                    errors: { email: 'Ya existe una cuenta con ese email' }
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            // Desde el registro público siempre se crean usuarios con rol "user"
            const newUser = await User.create({
                name: name.trim(),
                email,
                password: hashedPassword,
                role: 'user'
            });

            res.status(201).json({
                message: 'Usuario registrado correctamente',
                data: {
                    id: newUser._id,
                    name: newUser.name,
                    email: newUser.email
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error en el registro'
            });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;

            const user = await User.findOne({ email: email.toLowerCase().trim() });
            if (!user) {
                return res.status(401).json({
                    message: 'Credenciales inválidas'
                });
            }

            const isValid = await bcrypt.compare(password, user.password);
            if (!isValid) {
                return res.status(401).json({
                    message: 'Credenciales inválidas'
                });
            }

            // Agregamos el rol en el payload para saber qué puede hacer el usuario
            const payload = {
                id: user._id,
                name: user.name,
                role: user.role
            };

            const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

            res.json({
                message: 'success',
                token
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Error en el login'
            });
        }
    }

    async me(req, res) {
        try {
            const user = await User.findById(req.user.id).select('-password');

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
                message: 'Error obteniendo usuario'
            });
        }
    }
}

export default AuthController;
