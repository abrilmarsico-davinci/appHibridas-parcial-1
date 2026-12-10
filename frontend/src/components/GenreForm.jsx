import { useState } from 'react';
import { validarGenero } from '../utils/validaciones';
import FormField from './FormField';
import Alert from './Alert';

function GenreForm({ genre, onGuardar, onCancelar }) {
    const [valores, setValores] = useState({
        name: genre?.name || '',
        description: genre?.description || '',
        active: genre ? genre.active : true
    });
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [guardando, setGuardando] = useState(false);

    function handleChange(event) {
        const { name, value, type, checked } = event.target;
        setValores({ ...valores, [name]: type === 'checkbox' ? checked : value });
        if (errores[name]) {
            setErrores({ ...errores, [name]: '' });
        }
    }

    function handleBlur(event) {
        const { name } = event.target;
        const erroresActuales = validarGenero(valores);
        setErrores({ ...errores, [name]: erroresActuales[name] || '' });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMensaje('');

        const erroresValidacion = validarGenero(valores);
        setErrores(erroresValidacion);
        if (Object.keys(erroresValidacion).length > 0) {
            setMensaje('Revisá los campos marcados');
            return;
        }

        try {
            setGuardando(true);
            await onGuardar({
                name: valores.name.trim(),
                description: valores.description.trim(),
                active: valores.active
            });
        } catch (error) {
            setErrores(error.errors || {});
            setMensaje(error.message);
        } finally {
            setGuardando(false);
        }
    }

    return (
        <form className="form-card" onSubmit={handleSubmit} noValidate>
            <Alert mensaje={mensaje} onCerrar={() => setMensaje('')} />

            <FormField label="Nombre *" name="name" error={errores.name}>
                <input id="name" name="name" type="text" maxLength={50}
                    value={valores.name} onChange={handleChange} onBlur={handleBlur} />
            </FormField>

            <FormField label="Descripción" name="description" error={errores.description} ayuda={`${valores.description.length}/500 caracteres`}>
                <textarea id="description" name="description" rows={3} maxLength={500}
                    value={valores.description} onChange={handleChange} onBlur={handleBlur} />
            </FormField>

            <label className="checkbox">
                <input type="checkbox" name="active" checked={valores.active} onChange={handleChange} />
                Género activo (se muestra en el sitio público)
            </label>

            <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={onCancelar} disabled={guardando}>
                    Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={guardando}>
                    {guardando ? 'Guardando...' : genre ? 'Guardar cambios' : 'Crear género'}
                </button>
            </div>
        </form>
    );
}

export default GenreForm;
