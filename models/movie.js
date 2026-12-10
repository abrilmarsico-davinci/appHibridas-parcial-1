import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'El título es obligatorio'],
            trim: true,
            minlength: [2, 'El título debe tener al menos 2 caracteres'],
            maxlength: [100, 'El título no puede exceder 100 caracteres']
        },
        genre: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'genre',
            required: [true, 'El género es obligatorio']
        },
        releaseYear: {
            type: Number,
            required: [true, 'El año de lanzamiento es obligatorio'],
            min: [1888, 'El año debe ser 1888 o posterior'],
            max: [new Date().getFullYear() + 1, 'El año no puede ser tan lejano en el futuro']
        },
        director: {
            type: String,
            required: [true, 'El director es obligatorio'],
            trim: true,
            minlength: [2, 'El director debe tener al menos 2 caracteres'],
            maxlength: [80, 'El director no puede exceder 80 caracteres']
        },
        synopsis: {
            type: String,
            trim: true,
            maxlength: [1000, 'La sinopsis no puede exceder 1000 caracteres'],
            default: ''
        },
        duration: {
            type: Number,
            min: [1, 'La duración debe ser mayor a 0'],
            max: [600, 'La duración no puede superar los 600 minutos']
        },
        rating: {
            type: Number,
            min: [0, 'La calificación no puede ser menor a 0'],
            max: [10, 'La calificación no puede exceder 10'],
            default: 0
        },
        poster: {
            type: String,
            trim: true,
            default: ''
        },
        backdrop: {
            type: String,
            trim: true,
            default: ''
        },
        cast: [
            {
                name: { type: String, trim: true },
                character: { type: String, trim: true },
                photo: { type: String, trim: true }
            }
        ],
        trailer: {
            type: String,
            trim: true,
            default: ''
        },
        active: {
            type: Boolean,
            default: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'El usuario creador es obligatorio']
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }
);

const Movie = mongoose.model('movie', movieSchema);

export default Movie;
