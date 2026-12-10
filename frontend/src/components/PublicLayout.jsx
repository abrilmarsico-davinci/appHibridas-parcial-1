import { Outlet } from 'react-router-dom';
import Nav from './Nav';

// FrontOffice: barra de navegación + página actual + pie
function PublicLayout() {
    return (
        <div className="layout">
            <Nav />
            <main className="content">
                <Outlet />
            </main>
            <footer className="footer">
                <p>Películas App · Cusinier Candela, Marsico Abril</p>
                <p>Aplicaciones Híbridas · Escuela Da Vinci</p>
                <p className="footer-tmdb">
                    Datos e imágenes de películas: <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>.
                    Este sitio usa la API de TMDB pero no está avalado ni certificado por TMDB.
                </p>
            </footer>
        </div>
    );
}

export default PublicLayout;
