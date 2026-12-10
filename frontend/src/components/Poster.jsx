import { useState } from 'react';

// Muestra el póster. Si no hay URL o la imagen no carga, muestra la inicial del título.
function Poster({ src, titulo, grande = false }) {
    const [error, setError] = useState(false);
    const clase = grande ? 'poster poster-lg' : 'poster';

    if (!src || error) {
        return (
            <div className={`${clase} poster-vacio`}>
                <span>{titulo?.charAt(0).toUpperCase()}</span>
            </div>
        );
    }

    return <img className={clase} src={src} alt={`Póster de ${titulo}`} onError={() => setError(true)} />;
}

export default Poster;
