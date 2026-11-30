import { useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIAS, IMAGEN_GENERICA, normalizarProducto, PUBLICOS, siguienteCodigo, validarProducto } from "../../utils/catalogo.js";
import { formatearPrecio } from "../../utils/storage.js";
import Button from "../atoms/Button.jsx";
import CampoFormulario from "../molecules/CampoFormulario.jsx";

const VACIO = { nombre: "", descripcion: "", precio: "", stock: "", categoria: CATEGORIAS[0], publico: PUBLICOS[0], imagen: IMAGEN_GENERICA };

/** Gestión del catálogo: alta, edición, eliminación y restablecimiento de los productos. */
export default function AdminProductos({ productos, setProductos, restablecer, avisar }) {
  const [datos, setDatos] = useState(VACIO);
  const [editando, setEditando] = useState(null); // código del producto en edición
  const [errores, setErrores] = useState({});
  const [busqueda, setBusqueda] = useState("");
  const [porEliminar, setPorEliminar] = useState(null);
  const [confirmaRestablecer, setConfirmaRestablecer] = useState(false);

  const cambiar = (evento) => setDatos((actual) => ({ ...actual, [evento.target.name]: evento.target.value }));

  function limpiar() { setDatos(VACIO); setEditando(null); setErrores({}); }

  function editar(producto) {
    setEditando(producto.codigo);
    setDatos({ ...producto, precio: String(producto.precio), stock: String(producto.stock) });
    setErrores({});
    setPorEliminar(null);
  }

  function guardar(evento) {
    evento.preventDefault();
    const fallos = validarProducto(datos);
    setErrores(fallos);
    if (Object.keys(fallos).length) return;
    if (editando) {
      const actualizado = normalizarProducto(datos, editando);
      setProductos((actual) => actual.map((p) => (p.codigo === editando ? actualizado : p)));
      avisar(`${actualizado.nombre} fue actualizado.`);
    } else {
      const nuevo = normalizarProducto(datos, siguienteCodigo(productos, datos.publico));
      setProductos((actual) => [...actual, nuevo]);
      avisar(`${nuevo.nombre} se agregó al catálogo con el código ${nuevo.codigo}.`);
    }
    limpiar();
  }

  function eliminar(producto) {
    setProductos((actual) => actual.filter((p) => p.codigo !== producto.codigo));
    setPorEliminar(null);
    if (editando === producto.codigo) limpiar();
    avisar(`${producto.nombre} se eliminó del catálogo.`);
  }

  const texto = busqueda.trim().toLowerCase();
  const lista = productos.filter((p) => !texto || `${p.codigo} ${p.nombre} ${p.categoria} ${p.publico}`.toLowerCase().includes(texto));

  return (
    <>
      <form className="cuenta-tarjeta formulario-simple formulario-admin" onSubmit={guardar} noValidate aria-label={editando ? "Editar producto" : "Nuevo producto"}>
        <h2>{editando ? `Editar ${editando}` : "Nuevo producto"}</h2>
        <div className="formulario-grid">
          <CampoFormulario id="prod-nombre" etiqueta="Nombre" error={errores.nombre}><input id="prod-nombre" name="nombre" maxLength={80} value={datos.nombre} onChange={cambiar} aria-invalid={Boolean(errores.nombre)} /></CampoFormulario>
          <CampoFormulario id="prod-precio" etiqueta="Precio (CLP)" error={errores.precio}><input id="prod-precio" name="precio" type="number" min="1" step="1" value={datos.precio} onChange={cambiar} aria-invalid={Boolean(errores.precio)} /></CampoFormulario>
          <CampoFormulario id="prod-stock" etiqueta="Stock" error={errores.stock}><input id="prod-stock" name="stock" type="number" min="0" step="1" value={datos.stock} onChange={cambiar} aria-invalid={Boolean(errores.stock)} /></CampoFormulario>
          <CampoFormulario id="prod-categoria" etiqueta="Tipo"><select id="prod-categoria" name="categoria" value={datos.categoria} onChange={cambiar}>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select></CampoFormulario>
          <CampoFormulario id="prod-publico" etiqueta="Colección"><select id="prod-publico" name="publico" value={datos.publico} onChange={cambiar}>{PUBLICOS.map((c) => <option key={c}>{c}</option>)}</select></CampoFormulario>
          <CampoFormulario id="prod-imagen" etiqueta="Imagen (ruta en /public)"><input id="prod-imagen" name="imagen" value={datos.imagen} onChange={cambiar} /></CampoFormulario>
        </div>
        <CampoFormulario id="prod-descripcion" etiqueta="Descripción" error={errores.descripcion}><textarea id="prod-descripcion" name="descripcion" rows={2} maxLength={200} value={datos.descripcion} onChange={cambiar} aria-invalid={Boolean(errores.descripcion)} /></CampoFormulario>
        <div className="botones-fila">
          <Button className="boton boton-principal" type="submit">{editando ? "Guardar cambios" : "Agregar producto"}</Button>
          {editando && <Button className="boton boton-secundario" onClick={limpiar}>Cancelar edición</Button>}
        </div>
      </form>

      <section className="cuenta-tarjeta">
        <div className="barra-admin">
          <h2>Catálogo ({productos.length})</h2>
          <label className="cuenta-buscador" htmlFor="admin-buscar-producto">
            <span className="sr-only">Buscar producto</span>
            <input id="admin-buscar-producto" type="search" placeholder="Buscar por código, nombre o tipo" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} />
          </label>
        </div>
        {lista.length ? (
          <div className="table-responsive tabla-scroll">
            <table className="table align-middle tabla-admin">
              <thead><tr><th>Código</th><th>Producto</th><th>Tipo</th><th>Colección</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>
              <tbody>
                {lista.map((p) => (
                  <tr key={p.codigo}>
                    <td>{p.codigo}</td>
                    <td><Link to={`/producto/${p.codigo}`}>{p.nombre}</Link></td>
                    <td>{p.categoria}</td>
                    <td>{p.publico}</td>
                    <td>{formatearPrecio(p.precio)}</td>
                    <td className={p.stock === 0 ? "sin-stock" : ""}>{p.stock === 0 ? "Sin stock" : p.stock}</td>
                    <td>
                      <span className="acciones-fila">
                        <button type="button" className="boton-mini" aria-label={`Editar ${p.nombre}`} onClick={() => editar(p)}>Editar</button>
                        {porEliminar === p.codigo ? (
                          <>
                            <button type="button" className="boton-mini boton-peligro" aria-label={`Confirmar eliminar ${p.nombre}`} onClick={() => eliminar(p)}>Confirmar</button>
                            <button type="button" className="boton-mini" onClick={() => setPorEliminar(null)}>No</button>
                          </>
                        ) : (
                          <button type="button" className="boton-mini boton-peligro" aria-label={`Eliminar ${p.nombre}`} onClick={() => setPorEliminar(p.codigo)}>Eliminar</button>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>No hay productos que coincidan con la búsqueda.</p>}
        <div className="botones-fila">
          {confirmaRestablecer ? (
            <>
              <span>Se perderán los cambios hechos al catálogo.</span>
              <Button className="boton boton-secundario" onClick={() => { restablecer(); setConfirmaRestablecer(false); limpiar(); avisar("Catálogo de ejemplo restablecido."); }}>Sí, restablecer</Button>
              <Button className="boton boton-secundario" onClick={() => setConfirmaRestablecer(false)}>Cancelar</Button>
            </>
          ) : <Button className="boton boton-secundario" onClick={() => setConfirmaRestablecer(true)}>Restablecer catálogo de ejemplo</Button>}
        </div>
      </section>
    </>
  );
}
