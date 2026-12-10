import { Link } from 'react-router-dom';

function AccesoDenegado() {
    return (
        <section className="status-page">
            <h1>Acceso denegado</h1>
            <p>No tenés permisos para ver esta sección.</p>
            <Link to="/" className="btn btn-primary">Ir al catálogo</Link>
        </section>
    );
}

export default AccesoDenegado;
