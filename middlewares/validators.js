// Validaciones de los datos que llegan en el body.
// Si algo está mal responden 400 con el detalle por campo y no llegan al controlador.
import mongoose from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_REGEX = /^https?:\/\/.+/i;
// Acepta links de YouTube: youtube.com/watch?v=..., youtu.be/... o youtube.com/embed/...
const YOUTUBE_REGEX = /^https?:\/\/(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w-]{11}/i;

const isEmpty = (value) => value === undefined || value === null || String(value).trim() === '';
const noEsTexto = (value) => value !== undefined && value !== null && typeof value !== 'string';

// Si hay errores responde 400 con el detalle por campo, si no continúa
const responder = (errors, res, next) => {
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            message: 'Hay datos inválidos',
            errors
        });
    }
    next();
};

export const validateRegister = (req, res, next) => {
    const { name, email, password } = req.body || {};
    const errors = {};

    if (noEsTexto(name)) errors.name = 'El formato no es válido';
    else if (isEmpty(name)) errors.name = 'El nombre es obligatorio';
    else if (String(name).trim().length < 2 || String(name).trim().length > 50) errors.name = 'El nombre debe tener entre 2 y 50 caracteres';

    if (noEsTexto(email)) errors.email = 'El formato no es válido';
    else if (isEmpty(email)) errors.email = 'El email es obligatorio';
    else if (!EMAIL_REGEX.test(email)) errors.email = 'El email no es válido';

    if (noEsTexto(password)) errors.password = 'El formato no es válido';
    else if (isEmpty(password)) errors.password = 'La contraseña es obligatoria';
    else if (String(password).length < 6) errors.password = 'La contraseña debe tener al menos 6 caracteres';

    responder(errors, res, next);
};

export const validateLogin = (req, res, next) => {
    const { email, password } = req.body || {};
    const errors = {};

    if (noEsTexto(email)) errors.email = 'El formato no es válido';
    else if (isEmpty(email)) errors.email = 'El email es obligatorio';
    else if (!EMAIL_REGEX.test(email)) errors.email = 'El email no es válido';

    if (noEsTexto(password)) errors.password = 'El formato no es válido';
    else if (isEmpty(password)) errors.password = 'La contraseña es obligatoria';

    responder(errors, res, next);
};

// En la creación la contraseña es obligatoria; en la edición es opcional
export const validateUser = (isUpdate = false) => (req, res, next) => {
    const { name, email, password, role } = req.body || {};
    const errors = {};

    if (noEsTexto(name)) errors.name = 'El formato no es válido';
    else if (isEmpty(name)) errors.name = 'El nombre es obligatorio';
    else if (String(name).trim().length < 2 || String(name).trim().length > 50) errors.name = 'El nombre debe tener entre 2 y 50 caracteres';

    if (noEsTexto(email)) errors.email = 'El formato no es válido';
    else if (isEmpty(email)) errors.email = 'El email es obligatorio';
    else if (!EMAIL_REGEX.test(email)) errors.email = 'El email no es válido';

    if (!isUpdate && isEmpty(password)) errors.password = 'La contraseña es obligatoria';
    else if (!isEmpty(password) && String(password).length < 6) errors.password = 'La contraseña debe tener al menos 6 caracteres';

    if (!isEmpty(role) && !['user', 'admin'].includes(role)) errors.role = 'El rol debe ser user o admin';

    responder(errors, res, next);
};

export const validateGenre = (req, res, next) => {
    const { name, description, active } = req.body || {};
    const errors = {};

    if (noEsTexto(name)) errors.name = 'El formato no es válido';
    else if (isEmpty(name)) errors.name = 'El nombre es obligatorio';
    else if (String(name).trim().length < 2 || String(name).trim().length > 50) errors.name = 'El nombre debe tener entre 2 y 50 caracteres';

    if (!isEmpty(description) && String(description).trim().length > 500) errors.description = 'La descripción no puede exceder 500 caracteres';

    if (active !== undefined && typeof active !== 'boolean') errors.active = 'El estado debe ser verdadero o falso';

    responder(errors, res, next);
};

export const validateMovie = (req, res, next) => {
    const { title, genre, releaseYear, director, synopsis, duration, rating, poster, backdrop, trailer, active } = req.body || {};
    const errors = {};
    const maxYear = new Date().getFullYear() + 1;

    if (noEsTexto(title)) errors.title = 'El formato no es válido';
    else if (isEmpty(title)) errors.title = 'El título es obligatorio';
    else if (String(title).trim().length < 2 || String(title).trim().length > 100) errors.title = 'El título debe tener entre 2 y 100 caracteres';

    if (noEsTexto(genre)) errors.genre = 'El formato no es válido';
    else if (isEmpty(genre)) errors.genre = 'El género es obligatorio';
    else if (!mongoose.Types.ObjectId.isValid(genre)) errors.genre = 'El género no es válido';

    if (isEmpty(releaseYear)) errors.releaseYear = 'El año de estreno es obligatorio';
    else if (!Number.isInteger(Number(releaseYear)) || releaseYear < 1888 || releaseYear > maxYear) {
        errors.releaseYear = `El año debe ser un número entre 1888 y ${maxYear}`;
    }

    if (noEsTexto(director)) errors.director = 'El formato no es válido';
    else if (isEmpty(director)) errors.director = 'El director es obligatorio';
    else if (String(director).trim().length < 2 || String(director).trim().length > 80) errors.director = 'El director debe tener entre 2 y 80 caracteres';

    if (!isEmpty(synopsis) && String(synopsis).trim().length > 1000) errors.synopsis = 'La sinopsis no puede exceder 1000 caracteres';

    if (!isEmpty(duration) && (!Number.isInteger(Number(duration)) || duration < 1 || duration > 600)) {
        errors.duration = 'La duración debe ser un número entero entre 1 y 600 minutos';
    }

    if (!isEmpty(rating) && (isNaN(rating) || rating < 0 || rating > 10)) errors.rating = 'La calificación debe ser un número entre 0 y 10';

    if (!isEmpty(poster) && !URL_REGEX.test(poster)) errors.poster = 'El póster debe ser una URL que empiece con http:// o https://';

    if (!isEmpty(backdrop) && !URL_REGEX.test(backdrop)) errors.backdrop = 'La imagen de fondo debe ser una URL que empiece con http:// o https://';

    if (!isEmpty(trailer) && !YOUTUBE_REGEX.test(trailer)) errors.trailer = 'El tráiler debe ser un link de YouTube';

    if (active !== undefined && typeof active !== 'boolean') errors.active = 'El estado debe ser verdadero o falso';

    responder(errors, res, next);
};
