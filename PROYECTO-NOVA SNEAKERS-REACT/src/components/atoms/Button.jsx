/**
 * Botón reutilizable de NOVA SNEAKERS.
 * Recibe sus estilos, comportamiento y contenido mediante props.
 */
export default function Button({
  children,
  type = "button",
  className = "",
  disabled = false,
  onClick,
  ...props
}) {
  return (
    <button
      type={type}
      className={className}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}
