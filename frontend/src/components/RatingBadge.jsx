// Puntaje con color según el valor: verde (alto), amarillo (medio) o rojo (bajo)
function RatingBadge({ rating, grande = false }) {
    if (!rating) {
        return <span className={`rating-badge rating-sin ${grande ? 'rating-badge-lg' : ''}`}>Sin puntaje</span>;
    }

    let nivel = 'rating-bajo';
    if (rating >= 7.5) nivel = 'rating-alto';
    else if (rating >= 6) nivel = 'rating-medio';

    return (
        <span className={`rating-badge ${nivel} ${grande ? 'rating-badge-lg' : ''}`}>
            ★ {Number(rating).toFixed(1)}
        </span>
    );
}

export default RatingBadge;
