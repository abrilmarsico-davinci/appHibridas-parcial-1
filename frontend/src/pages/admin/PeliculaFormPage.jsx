import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerPelicula, obtenerGeneros, crearPelicula, actualizarPelicula } from '../../service/api.js';
import MovieForm from '../../components/MovieForm';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';

// Crear: /admin/peliculas/nueva  ·  Editar: /admin/peliculas/:id/editar
function PeliculaFormPage() {
    const { id } = useParams();
    const esEdicion = Boolean(id);
    const navigate = useNavigate();

    const [pelicula, setPelicula] = useState(null);
    const [generos, setGeneros] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [recargar, setRecargar] = useState(0);

    useEffect(() => {
        async function cargarDatos() {
            try {
                setCargando(true);
                setError('');
                const resGeneros = await obtenerGeneros();
                setGeneros(resGeneros.data);
                if (esEdicion) {
                    const resPelicula = await obtenerPelicula(id);
                    setPelicula(resPelicula.data);
                }
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }
        cargarDatos();
    }, [id, esEdicion, recargar]);

    async function guardar(datos) {
        const response = esEdicion ? await actualizarPelicula(id, datos) : await crearPelicula(datos);
        navigate('/admin/peliculas', { state: { mensaje: response.message } });
    }

    return (
        <section>
            <div className="page-header">
                <h1>{esEdicion ? 'Editar película' : 'Nueva película'}</h1>
                <Link to="/admin/peliculas" className="back-link">← Volver al listado</Link>
            </div>

            {cargando ? (
                <Loader />
            ) : error ? (
                <ErrorMessage mensaje={error} onReintentar={() => setRecargar(recargar + 1)} />
            ) : (
                <MovieForm
                    movie={pelicula}
                    generos={generos}
                    onGuardar={guardar}
                    onCancelar={() => navigate('/admin/peliculas')}
                />
            )}
        </section>
    );
}

export default PeliculaFormPage;
