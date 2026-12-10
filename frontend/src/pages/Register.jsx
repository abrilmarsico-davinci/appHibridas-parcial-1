import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registrarUsuario } from '../service/api.js';
import { validarRegistro } from '../utils/validaciones';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

function Register() {
    const [valores, setValores] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    function handleChange(event) {
        const { name, value } = event.target;
        setValores({ ...valores, [name]: value });
        if (errores[name]) {
            setErrores({ ...errores, [name]: '' });
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMensaje('');

        const erroresValidacion = validarRegistro(valores);
        setErrores(erroresValidacion);
        if (Object.keys(erroresValidacion).length > 0) {
            return;
        }

        try {
            setCargando(true);
            await registrarUsuario(valores.name.trim(), valores.email.trim(), valores.password);
            // Una vez registrado, iniciamos sesión con los mismos datos
            await login(valores.email.trim(), valores.password);
            navigate('/', { replace: true });
        } catch (error) {
            setErrores(error.errors || {});
            setMensaje(error.message);
        } finally {
            setCargando(false);
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-form">
                <h1>Crear cuenta</h1>
                <Alert mensaje={mensaje} onCerrar={() => setMensaje('')} />

                <form onSubmit={handleSubmit} noValidate>
                    <FormField label="Nombre" name="name" error={errores.name}>
                        <input id="name" name="name" type="text" autoComplete="name" maxLength={50}
                            value={valores.name} onChange={handleChange} />
                    </FormField>

                    <FormField label="Email" name="email" error={errores.email}>
                        <input id="email" name="email" type="email" autoComplete="email" placeholder="nombre@mail.com"
                            value={valores.email} onChange={handleChange} />
                    </FormField>

                    <FormField label="Contraseña" name="password" error={errores.password} ayuda="Mínimo 6 caracteres">
                        <input id="password" name="password" type="password" autoComplete="new-password"
                            value={valores.password} onChange={handleChange} />
                    </FormField>

                    <FormField label="Repetir contraseña" name="confirmPassword" error={errores.confirmPassword}>
                        <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password"
                            value={valores.confirmPassword} onChange={handleChange} />
                    </FormField>

                    <button type="submit" className="btn btn-primary btn-block" disabled={cargando}>
                        {cargando ? 'Creando cuenta...' : 'Registrarme'}
                    </button>
                </form>

                <p className="auth-footer">¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></p>
                <p className="auth-footer"><Link to="/">Volver al catálogo</Link></p>
            </div>
        </div>
    );
}

export default Register;
