// Mensaje de éxito o error que se muestra arriba de un formulario o listado
function Alert({ tipo = 'error', mensaje, onCerrar }) {
    if (!mensaje) return null;

    return (
        <div className={`alert alert-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
            <span>{mensaje}</span>
            {onCerrar && (
                <button type="button" className="alert-close" onClick={onCerrar} aria-label="Cerrar mensaje">
                    ×
                </button>
            )}
        </div>
    );
}

export default Alert;
