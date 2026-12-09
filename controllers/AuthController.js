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

            if (!name || !email || !password) {
                return res.status(400).json({
                    message: 'Por favor ingresa email, contraseña y nombre'
                });
            }

            if (typeof password != 'string' || password.length < 6) {
                return res.status(400).json({
                    message: 'La contraseña debe tener al menos 6 caracteres'
                });
            }

            const exists = await User.findOne({ email: email.toLowerCase() });
            if (exists) {
                return res.status(409).json({
                    message: 'El usuario ya existe'
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = await User.create({
                name,
                email,
                password: hashedPassword
            });

            res.status(201).json({
                message: 'success',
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

            if (!email || !password) {
                return res.status(400).json({
                    message: 'Por favor ingresa email y contraseña'
                });
            }

            const user = await User.findOne({ email: email.toLowerCase() });
            if (!user) {
                return res.status(401).json({
                    message: 'Credenciales Invalidas'
                });
            }

            const isValid = await bcrypt.compare(password, user.password);
            if (!isValid) {
                return res.status(401).json({
                    message: 'Credenciales Invalidas'
                });
            }

            const payload = {
                id: user._id,
                name: user.name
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
