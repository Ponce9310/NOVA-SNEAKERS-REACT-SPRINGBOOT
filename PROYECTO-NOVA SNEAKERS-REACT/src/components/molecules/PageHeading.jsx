export default function PageHeading({ titulo, etiqueta = "NOVA SNEAKERS", descripcion }) {
  return <section className="encabezado-pagina"><div className="contenedor"><p className="etiqueta">{etiqueta}</p><h1>{titulo}</h1><p>{descripcion}</p></div></section>;
}
