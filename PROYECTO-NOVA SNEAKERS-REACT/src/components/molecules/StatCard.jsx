/** Tarjeta de indicador (KPI): etiqueta, valor destacado y detalle opcional. */
export default function StatCard({ etiqueta, valor, detalle }) {
  return (
    <article className="stat-card">
      <p className="stat-card-etiqueta">{etiqueta}</p>
      <strong className="stat-card-valor">{valor}</strong>
      {detalle && <small className="stat-card-detalle">{detalle}</small>}
    </article>
  );
}
