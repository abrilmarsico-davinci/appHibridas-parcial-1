import { Link } from 'react-router-dom';

function NotFound() {
    return (
        <section className="status-page">
            <h1>404</h1>
            <p>La página que buscás no existe.</p>
            <Link to="/" className="btn btn-primary">Ir al catálogo</Link>
        </section>
    );
}

export default NotFound;
