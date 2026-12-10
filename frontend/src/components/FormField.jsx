// Campo de formulario con su etiqueta y el mensaje de error debajo
function FormField({ label, name, error, ayuda, children }) {
    return (
        <div className={`form-field ${error ? 'has-error' : ''}`}>
            <label htmlFor={name}>{label}</label>
            {children}
            {error ? (
                <small className="field-error" id={`${name}-error`}>{error}</small>
            ) : (
                ayuda && <small className="field-help">{ayuda}</small>
            )}
        </div>
    );
}

export default FormField;
