// Muestra un error de carga con la opción de reintentar
function ErrorMessage({ mensaje, onReintentar }) {
    if (!mensaje) return null;

    return (
        <div className="error-box" role="alert">
            <p><strong>No pudimos cargar la información.</strong></p>
            <p>{mensaje}</p>
            {onReintentar && (
                <button type="button" className="btn btn-secondary" onClick={onReintentar}>
                    Reintentar
                </button>
            )}
        </div>
    );
}

export default ErrorMessage;
