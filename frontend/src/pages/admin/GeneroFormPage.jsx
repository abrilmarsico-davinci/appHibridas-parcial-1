import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerGenero, crearGenero, actualizarGenero } from '../../service/api.js';
import GenreForm from '../../components/GenreForm';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';

// Crear: /admin/generos/nuevo  ·  Editar: /admin/generos/:id/editar
function GeneroFormPage() {
    const { id } = useParams();
    const esEdicion = Boolean(id);
    const navigate = useNavigate();

    const [genero, setGenero] = useState(null);
    const [cargando, setCargando] = useState(esEdicion);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);

    useEffect(() => {
        if (!esEdicion) return;

        async function cargarGenero() {
            try {
                setCargando(true);
                setError('');
                const response = await obtenerGenero(id);
                setGenero(response.data);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarGenero();
    }, [id, esEdicion, recargar]);

    async function guardar(datos) {
        const response = esEdicion ? await actualizarGenero(id, datos) : await crearGenero(datos);
        navigate('/admin/generos', { state: { mensaje: response.message } });
    }

    return (
        <section>
            <div className="page-header">
                <h1>{esEdicion ? 'Editar género' : 'Nuevo género'}</h1>
                <Link to="/admin/generos" className="back-link">← Volver al listado</Link>
            </div>

            {cargando ? (
                <Loader />
            ) : error ? (
                <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />
            ) : (
                <GenreForm genre={genero} onGuardar={guardar} onCancelar={() => navigate('/admin/generos')} />
            )}
        </section>
    );
}

export default GeneroFormPage;
