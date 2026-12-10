// Ventana de confirmación antes de una acción que no se puede deshacer
function ConfirmModal({ abierto, titulo, mensaje, textoConfirmar = 'Eliminar', procesando = false, onConfirmar, onCancelar }) {
    if (!abierto) return null;

    return (
        <div className="modal-backdrop" onClick={procesando ? undefined : onCancelar}>
            <div
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-titulo"
                onClick={(e) => e.stopPropagation()}
            >
                <h3 id="modal-titulo">{titulo}</h3>
                <p>{mensaje}</p>
                <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={onCancelar} disabled={procesando}>
                        Cancelar
                    </button>
                    <button type="button" className="btn btn-danger" onClick={onConfirmar} disabled={procesando}>
                        {procesando ? 'Procesando...' : textoConfirmar}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
