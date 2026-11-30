import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { products as productosEstaticos } from "../data/products.js";
import { filtrarProductos } from "../utils/storage.js";
import MainLayout from "../layouts/MainLayout.jsx";
import ProductCard from "../components/organisms/ProductCard.jsx";

function Catalog({ shop }) {
  const catalogo = shop.productos ?? productosEstaticos;
  const location = useLocation();
  const queryInicial = new URLSearchParams(location.search).get("q") || "";
  const [texto, setTexto] = useState(queryInicial);
  const [categoria, setCategoria] = useState("Todas");
  const [publico, setPublico] = useState("Todos");
  const [orden, setOrden] = useState("relevancia");
  const [pagina, setPagina] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [visibles, setVisibles] = useState(() => cantidadVisible(window.innerWidth));

  useEffect(() => {
    setTexto(new URLSearchParams(location.search).get("q") || "");
  }, [location.search]);

  useEffect(() => {
    function actualizarVisibles() {
      setVisibles(cantidadVisible(window.innerWidth));
    }
    window.addEventListener("resize", actualizarVisibles);
    return () => window.removeEventListener("resize", actualizarVisibles);
  }, []);

  const lista = useMemo(() => {
    const resultado = filtrarProductos(catalogo, texto, categoria, publico).slice();
    if (orden === "precio-menor") resultado.sort((a, b) => a.precio - b.precio);
    else if (orden === "precio-mayor") resultado.sort((a, b) => b.precio - a.precio);
    else if (orden === "stock") resultado.sort((a, b) => b.stock - a.stock);
    else resultado.sort((a, b) => a.codigo.localeCompare(b.codigo));
    return resultado;
  }, [catalogo, texto, categoria, publico, orden]);

  const paginas = useMemo(() => {
    const grupos = [];
    for (let indice = 0; indice < lista.length; indice += visibles) {
      grupos.push(lista.slice(indice, indice + visibles));
    }
    return grupos;
  }, [lista, visibles]);

  useEffect(() => setPagina(0), [texto, categoria, publico, orden, visibles]);
  useEffect(() => {
    if (pausado || paginas.length <= 1) return undefined;
    const intervalo = window.setInterval(() => {
      setPagina((actual) => (actual + 1) % paginas.length);
    }, 4500);
    return () => window.clearInterval(intervalo);
  }, [pausado, paginas.length]);

  const anterior = () => setPagina((actual) => (actual - 1 + paginas.length) % paginas.length);
  const siguiente = () => setPagina((actual) => (actual + 1) % paginas.length);

  return (
    <MainLayout shop={shop} wide pageClass="pagina-productos">
      <section className="encabezado-pagina catalogo-encabezado">
        <div className="contenedor">
          <p className="etiqueta">COLECCIÓN NOVA</p>
          <h1>Encuentra tu próximo par favorito.</h1>
          <p>Modelos urbanos y deportivos seleccionados para acompañar tu estilo y movimiento.</p>
        </div>
      </section>
      <section className="seccion catalogo react-catalogo">
        <div className="contenedor">
          <div className="catalogo-herramientas">
            <div className="filtros-catalogo-bloque">
              <div className="filtros-publico" aria-label="Filtrar por público">
                <span className="titulo-filtro">Colección</span>
                {["Todos", "Unisex", "Mujer", "Niños"].map((opcion) => (
                  <button type="button" key={opcion} className={`filtro-categoria ${publico === opcion ? "activo" : ""}`} aria-pressed={publico === opcion} onClick={() => setPublico(opcion)}>{opcion}</button>
                ))}
              </div>
              <div className="filtros-categoria" aria-label="Filtrar por tipo de zapatilla">
                <span className="titulo-filtro">Tipo</span>
                {["Todas", "Running", "Urbanas", "Basketball", "Training"].map((opcion) => (
                  <button type="button" key={opcion} className={`filtro-categoria ${categoria === opcion ? "activo" : ""}`} aria-pressed={categoria === opcion} onClick={() => setCategoria(opcion)}>{opcion === "Todas" ? "Todos" : opcion}</button>
                ))}
              </div>
            </div>
            <label className="buscador-catalogo">
              <span className="sr-only">Buscar productos</span>
              <input type="search" value={texto} onChange={(evento) => setTexto(evento.target.value)} placeholder="Buscar producto o código..." autoComplete="off" />
            </label>
            <div className="orden-catalogo">
              <label htmlFor="orden-productos-react">Ordenar</label>
              <select id="orden-productos-react" value={orden} onChange={(evento) => setOrden(evento.target.value)}>
                <option value="relevancia">Relevancia</option>
                <option value="precio-menor">Precio menor a mayor</option>
                <option value="precio-mayor">Precio mayor a menor</option>
                <option value="stock">Mayor disponibilidad</option>
              </select>
            </div>
          </div>
          <p className="catalogo-contador" aria-live="polite">{lista.length} productos encontrados</p>
          {lista.length > 0 ? (
            <>
              <div className="carrusel-productos" aria-label="Carrusel de productos" onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)} onFocus={() => setPausado(true)} onBlur={(evento) => { if (!evento.currentTarget.contains(evento.relatedTarget)) setPausado(false); }}>
                <button type="button" className="flecha-carrusel flecha-anterior" onClick={anterior} disabled={paginas.length <= 1} aria-label="Productos anteriores">‹</button>
                <div className="ventana-carrusel" aria-live="polite">
                  <div className="carrusel-pista" style={{ transform: `translate3d(-${pagina * 100}%, 0, 0)` }}>
                    {paginas.map((grupo, indice) => (
                      <div className="pagina-carrusel" key={`${grupo[0]?.codigo || "pagina"}-${indice}`}>
                        {grupo.map((producto) => (
                          <ProductCard key={producto.codigo} producto={producto} favorito={shop.favoritos.some((item) => item.codigo === producto.codigo)} cantidadEnCarrito={shop.carrito.find((item) => item.codigo === producto.codigo)?.cantidad || 0} onFavorito={shop.favorito} onAgregar={shop.agregar} />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
                <button type="button" className="flecha-carrusel flecha-siguiente" onClick={siguiente} disabled={paginas.length <= 1} aria-label="Productos siguientes">›</button>
              </div>
              <div className="indicadores-carrusel" aria-label="Páginas del catálogo">
                {paginas.map((grupo, indice) => (
                  <button type="button" key={`indicador-${grupo[0]?.codigo || indice}`} className={`indicador-carrusel ${indice === pagina ? "activo" : ""}`} aria-label={`Ir a la página ${indice + 1}`} aria-current={indice === pagina ? "page" : undefined} onClick={() => setPagina(indice)} />
                ))}
              </div>
            </>
          ) : (
            <div className="estado-vacio-catalogo"><h2>No encontramos productos</h2><p>Prueba con otros filtros o términos de búsqueda.</p><button className="boton boton-principal" type="button" onClick={() => { setTexto(""); setCategoria("Todas"); setPublico("Todos"); }}>Limpiar filtros</button></div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}

function cantidadVisible(ancho) {
  if (ancho <= 760) return 1;
  if (ancho <= 1000) return 2;
  return 4;
}

export default Catalog;
