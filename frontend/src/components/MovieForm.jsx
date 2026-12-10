import { useState } from 'react';
import { validarPelicula, ANIO_MAXIMO } from '../utils/validaciones';
import FormField from './FormField';
import Alert from './Alert';
import Poster from './Poster';

// Formulario para crear o editar una película.
// Si recibe "movie" carga sus datos (edición); si no, arranca vacío (alta).
function MovieForm({ movie, generos, onGuardar, onCancelar }) {
    const [valores, setValores] = useState({
        title: movie?.title || '',
        genre: movie?.genre?._id || movie?.genre || '',
        releaseYear: movie?.releaseYear ?? '',
        director: movie?.director || '',
        synopsis: movie?.synopsis || '',
        duration: movie?.duration ?? '',
        rating: movie?.rating ?? '',
        poster: movie?.poster || '',
        backdrop: movie?.backdrop || '',
        trailer: movie?.trailer || '',
        active: movie ? movie.active : true
    });
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [guardando, setGuardando] = useState(false);

    function handleChange(event) {
        const { name, value, type, checked } = event.target;
        setValores({ ...valores, [name]: type === 'checkbox' ? checked : value });
        // Al corregir un campo sacamos su error
        if (errores[name]) {
            setErrores({ ...errores, [name]: '' });
        }
    }

    // Valida el campo cuando el usuario sale de él
    function handleBlur(event) {
        const { name } = event.target;
        const erroresActuales = validarPelicula(valores);
        setErrores({ ...errores, [name]: erroresActuales[name] || '' });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMensaje('');

        const erroresValidacion = validarPelicula(valores);
        setErrores(erroresValidacion);
        if (Object.keys(erroresValidacion).length > 0) {
            setMensaje('Revisá los campos marcados');
            return;
        }

        try {
            setGuardando(true);
            await onGuardar({
                title: valores.title.trim(),
                genre: valores.genre,
                releaseYear: Number(valores.releaseYear),
                director: valores.director.trim(),
                synopsis: valores.synopsis.trim(),
                duration: valores.duration === '' ? null : Number(valores.duration),
                rating: valores.rating === '' ? 0 : Number(valores.rating),
                poster: valores.poster.trim(),
                backdrop: valores.backdrop.trim(),
                trailer: valores.trailer.trim(),
                active: valores.active
            });
        } catch (error) {
            // Errores que devuelve el backend (generales y por campo)
            setErrores(error.errors || {});
            setMensaje(error.message);
        } finally {
            setGuardando(false);
        }
    }

    return (
        <form className="form-card" onSubmit={handleSubmit} noValidate>
            <Alert mensaje={mensaje} onCerrar={() => setMensaje('')} />

            <div className="form-grid">
                <FormField label="Título *" name="title" error={errores.title}>
                    <input id="title" name="title" type="text" maxLength={100}
                        value={valores.title} onChange={handleChange} onBlur={handleBlur} />
                </FormField>

                <FormField label="Director *" name="director" error={errores.director}>
                    <input id="director" name="director" type="text" maxLength={80}
                        value={valores.director} onChange={handleChange} onBlur={handleBlur} />
                </FormField>

                <FormField label="Género *" name="genre" error={errores.genre}
                    ayuda={generos.length === 0 ? 'Primero tenés que crear un género' : ''}>
                    <select id="genre" name="genre" value={valores.genre} onChange={handleChange} onBlur={handleBlur}>
                        <option value="">Seleccioná un género</option>
                        {generos.map((genero) => (
                            <option key={genero._id} value={genero._id}>
                                {genero.name}{genero.active ? '' : ' (inactivo)'}
                            </option>
                        ))}
                    </select>
                </FormField>

                <FormField label="Año de estreno *" name="releaseYear" error={errores.releaseYear}>
                    <input id="releaseYear" name="releaseYear" type="number" min={1888} max={ANIO_MAXIMO}
                        value={valores.releaseYear} onChange={handleChange} onBlur={handleBlur} />
                </FormField>

                <FormField label="Duración (minutos)" name="duration" error={errores.duration}>
                    <input id="duration" name="duration" type="number" min={1} max={600}
                        value={valores.duration} onChange={handleChange} onBlur={handleBlur} />
                </FormField>

                <FormField label="Calificación (0 a 10)" name="rating" error={errores.rating}>
                    <input id="rating" name="rating" type="number" min={0} max={10} step={0.1}
                        value={valores.rating} onChange={handleChange} onBlur={handleBlur} />
                </FormField>

                <FormField label="URL del póster" name="poster" error={errores.poster} ayuda="Opcional. Ej: https://sitio.com/poster.jpg">
                    <input id="poster" name="poster" type="url" placeholder="https://"
                        value={valores.poster} onChange={handleChange} onBlur={handleBlur} />
                </FormField>

                <FormField label="Imagen de fondo (URL)" name="backdrop" error={errores.backdrop} ayuda="Opcional. Imagen horizontal para el banner y el detalle">
                    <input id="backdrop" name="backdrop" type="url" placeholder="https://"
                        value={valores.backdrop} onChange={handleChange} onBlur={handleBlur} />
                </FormField>

                <FormField label="Tráiler (YouTube)" name="trailer" error={errores.trailer} ayuda="Opcional. Ej: https://www.youtube.com/watch?v=...">
                    <input id="trailer" name="trailer" type="url" placeholder="https://www.youtube.com/watch?v="
                        value={valores.trailer} onChange={handleChange} onBlur={handleBlur} />
                </FormField>
            </div>

            <div className="form-poster">
                <FormField label="Sinopsis" name="synopsis" error={errores.synopsis} ayuda={`${valores.synopsis.length}/1000 caracteres`}>
                    <textarea id="synopsis" name="synopsis" rows={5} maxLength={1000}
                        value={valores.synopsis} onChange={handleChange} onBlur={handleBlur} />
                </FormField>
                <Poster key={valores.poster} src={errores.poster ? '' : valores.poster.trim()} titulo={valores.title || '?'} />
            </div>

            <label className="checkbox">
                <input type="checkbox" name="active" checked={valores.active} onChange={handleChange} />
                Visible en el catálogo público
            </label>

            <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={onCancelar} disabled={guardando}>
                    Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={guardando}>
                    {guardando ? 'Guardando...' : movie ? 'Guardar cambios' : 'Crear película'}
                </button>
            </div>
        </form>
    );
}

export default MovieForm;
