// Validaciones del lado del cliente. Siguen las mismas reglas que los esquemas del backend.
// Cada función devuelve un objeto { campo: 'mensaje de error' }; si está vacío, el formulario es válido.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_REGEX = /^https?:\/\/.+/i;
const YOUTUBE_REGEX = /^https?:\/\/(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w-]{11}/i;
export const ANIO_MAXIMO = new Date().getFullYear() + 1;

const vacio = (valor) => valor === undefined || valor === null || String(valor).trim() === '';
const largo = (valor) => String(valor).trim().length;

const validarNombre = (name, errors) => {
    if (vacio(name)) errors.name = 'El nombre es obligatorio';
    else if (largo(name) < 2 || largo(name) > 50) errors.name = 'El nombre debe tener entre 2 y 50 caracteres';
};

const validarEmail = (email, errors) => {
    if (vacio(email)) errors.email = 'El email es obligatorio';
    else if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Ingresá un email válido (ej: nombre@mail.com)';
};

const validarPassword = (password, errors, obligatoria = true) => {
    if (vacio(password)) {
        if (obligatoria) errors.password = 'La contraseña es obligatoria';
    } else if (password.length < 6) {
        errors.password = 'La contraseña debe tener al menos 6 caracteres';
    } else if (password.length > 64) {
        errors.password = 'La contraseña no puede superar los 64 caracteres';
    }
};

export const validarLogin = ({ email, password }) => {
    const errors = {};
    validarEmail(email, errors);
    if (vacio(password)) errors.password = 'La contraseña es obligatoria';
    return errors;
};

export const validarRegistro = ({ name, email, password, confirmPassword }) => {
    const errors = {};
    validarNombre(name, errors);
    validarEmail(email, errors);
    validarPassword(password, errors);
    if (!errors.password && password !== confirmPassword) errors.confirmPassword = 'Las contraseñas no coinciden';
    return errors;
};

export const validarUsuario = ({ name, email, password, role }, esEdicion = false) => {
    const errors = {};
    validarNombre(name, errors);
    validarEmail(email, errors);
    validarPassword(password, errors, !esEdicion);
    if (!['user', 'admin'].includes(role)) errors.role = 'Seleccioná un rol válido';
    return errors;
};

export const validarGenero = ({ name, description }) => {
    const errors = {};
    validarNombre(name, errors);
    if (!vacio(description) && largo(description) > 500) errors.description = 'La descripción no puede superar los 500 caracteres';
    return errors;
};

export const validarPelicula = ({ title, genre, releaseYear, director, synopsis, duration, rating, poster, backdrop, trailer }) => {
    const errors = {};

    if (vacio(title)) errors.title = 'El título es obligatorio';
    else if (largo(title) < 2 || largo(title) > 100) errors.title = 'El título debe tener entre 2 y 100 caracteres';

    if (vacio(genre)) errors.genre = 'Seleccioná un género';

    if (vacio(releaseYear)) errors.releaseYear = 'El año de estreno es obligatorio';
    else if (!Number.isInteger(Number(releaseYear)) || releaseYear < 1888 || releaseYear > ANIO_MAXIMO) {
        errors.releaseYear = `Ingresá un año entre 1888 y ${ANIO_MAXIMO}`;
    }

    if (vacio(director)) errors.director = 'El director es obligatorio';
    else if (largo(director) < 2 || largo(director) > 80) errors.director = 'El director debe tener entre 2 y 80 caracteres';

    if (!vacio(synopsis) && largo(synopsis) > 1000) errors.synopsis = 'La sinopsis no puede superar los 1000 caracteres';

    if (!vacio(duration) && (!Number.isInteger(Number(duration)) || duration < 1 || duration > 600)) {
        errors.duration = 'La duración debe ser un número entero entre 1 y 600 minutos';
    }

    if (!vacio(rating) && (isNaN(rating) || rating < 0 || rating > 10)) errors.rating = 'La calificación debe estar entre 0 y 10';

    if (!vacio(poster) && !URL_REGEX.test(poster.trim())) errors.poster = 'La URL debe empezar con http:// o https://';

    if (!vacio(backdrop) && !URL_REGEX.test(backdrop.trim())) errors.backdrop = 'La URL debe empezar con http:// o https://';

    if (!vacio(trailer) && !YOUTUBE_REGEX.test(trailer.trim())) errors.trailer = 'Pegá un link de YouTube (ej: https://www.youtube.com/watch?v=...)';

    return errors;
};
