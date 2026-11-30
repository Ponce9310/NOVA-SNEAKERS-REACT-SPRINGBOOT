/** Campo de formulario: etiqueta, control y mensaje de error asociado (fuera de la etiqueta, para no alterar su nombre accesible). */
export default function CampoFormulario({ id, etiqueta, error, children }) {
  return (
    <div className="campo-formulario">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {error && <small className="error" role="alert" id={`${id}-error`}>{error}</small>}
    </div>
  );
}
