import { useState } from 'react';
import { validarUsuario } from '../utils/validaciones';
import FormField from './FormField';
import Alert from './Alert';

function UserForm({ usuario, esUsuarioActual, onGuardar, onCancelar }) {
    const esEdicion = Boolean(usuario);
    const [valores, setValores] = useState({
        name: usuario?.name || '',
        email: usuario?.email || '',
        password: '',
        role: usuario?.role || 'user'
    });
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [guardando, setGuardando] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;
        setValores({ ...valores, [name]: value });
        if (errores[name]) {
            setErrores({ ...errores, [name]: '' });
        }
    }

    function handleBlur(event) {
        const { name } = event.target;
        const erroresActuales = validarUsuario(valores, esEdicion);
        setErrores({ ...errores, [name]: erroresActuales[name] || '' });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMensaje('');

        const erroresValidacion = validarUsuario(valores, esEdicion);
        setErrores(erroresValidacion);
        if (Object.keys(erroresValidacion).length > 0) {
            setMensaje('Revisá los campos marcados');
            return;
        }

        const datos = {
            name: valores.name.trim(),
            email: valores.email.trim(),
            role: valores.role
        };
        // En la edición la contraseña solo se envía si se escribió una nueva
        if (valores.password) {
            datos.password = valores.password;
        }

        try {
            setGuardando(true);
            await onGuardar(datos);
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

            <FormField label="Email *" name="email" error={errores.email}>
                <input id="email" name="email" type="email" autoComplete="off"
                    value={valores.email} onChange={handleChange} onBlur={handleBlur} />
            </FormField>

            <FormField
                label={esEdicion ? 'Nueva contraseña' : 'Contraseña *'}
                name="password"
                error={errores.password}
                ayuda={esEdicion ? 'Dejala vacía para no cambiarla' : 'Mínimo 6 caracteres'}
            >
                <input id="password" name="password" type="password" autoComplete="new-password"
                    value={valores.password} onChange={handleChange} onBlur={handleBlur} />
            </FormField>

            <FormField label="Rol *" name="role" error={errores.role}
                ayuda={esUsuarioActual ? 'No podés cambiar tu propio rol' : ''}>
                <select id="role" name="role" value={valores.role} onChange={handleChange} disabled={esUsuarioActual}>
                    <option value="user">Usuario</option>
                    <option value="admin">Administrador</option>
                </select>
            </FormField>

            <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={onCancelar} disabled={guardando}>
                    Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={guardando}>
                    {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear usuario'}
                </button>
            </div>
        </form>
    );
}

export default UserForm;
