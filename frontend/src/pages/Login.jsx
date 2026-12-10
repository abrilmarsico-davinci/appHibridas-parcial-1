import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validarLogin } from '../utils/validaciones';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    async function handleSubmit(event) {
        event.preventDefault();
        setMensaje('');

        const erroresValidacion = validarLogin({ email, password });
        setErrores(erroresValidacion);
        if (Object.keys(erroresValidacion).length > 0) {
            return;
        }

        try {
            setCargando(true);
            const usuario = await login(email.trim(), password);
            // Volvemos a la página que pidió el login; si no hay, el admin va a su panel
            const destino = location.state?.from?.pathname || (usuario.role === 'admin' ? '/admin' : '/');
            navigate(destino, { replace: true });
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
                <h1>Iniciar sesión</h1>
                <Alert mensaje={mensaje} onCerrar={() => setMensaje('')} />

                <form onSubmit={handleSubmit} noValidate>
                    <FormField label="Email" name="email" error={errores.email}>
                        <input id="email" type="email" autoComplete="email" placeholder="nombre@mail.com"
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                    </FormField>

                    <FormField label="Contraseña" name="password" error={errores.password}>
                        <input id="password" type="password" autoComplete="current-password"
                            value={password} onChange={(e) => setPassword(e.target.value)} />
                    </FormField>

                    <button type="submit" className="btn btn-primary btn-block" disabled={cargando}>
                        {cargando ? 'Ingresando...' : 'Ingresar'}
                    </button>
                </form>

                <p className="auth-footer">¿No tenés cuenta? <Link to="/register">Registrate</Link></p>
                <p className="auth-footer"><Link to="/">Volver al catálogo</Link></p>
            </div>
        </div>
    );
}

export default Login;
