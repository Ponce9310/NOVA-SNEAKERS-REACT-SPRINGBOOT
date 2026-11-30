import { ESTADOS_PEDIDO, estadosPermitidos } from "../../utils/pedidos.js";

/** Etiqueta de color con el estado de un pedido. */
export default function EstadoPedido({ estado }) {
  return <span className={`estado-pedido estado-${estado.toLowerCase()}`}>{estado}</span>;
}

/** Selector que solo ofrece los estados a los que el pedido puede avanzar. */
export function SelectorEstado({ pedido, estado, onCambiar }) {
  const opciones = estadosPermitidos(estado).filter((e) => ESTADOS_PEDIDO.includes(e));
  if (opciones.length <= 1) return <EstadoPedido estado={estado} />;
  return (
    <select className="selector-estado" aria-label={`Estado del pedido ${pedido.id}`} value={estado} onChange={(evento) => onCambiar(pedido.id, evento.target.value)}>
      {opciones.map((opcion) => <option key={opcion} value={opcion}>{opcion}</option>)}
    </select>
  );
}
