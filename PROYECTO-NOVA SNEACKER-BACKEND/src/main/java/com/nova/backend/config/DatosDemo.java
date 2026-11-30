package com.nova.backend.config;

import com.nova.backend.productos.dto.ProductoRequest;
import com.nova.backend.productos.repository.ProductoRepository;
import com.nova.backend.productos.service.ProductoService;
import com.nova.backend.usuarios.repository.UsuarioRepository;
import com.nova.backend.usuarios.service.UsuarioService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Cuentas demo (una por rol) y catálogo de ejemplo (el mismo del frontend).
 * Solo se crean si no existen, así que se puede reiniciar sin duplicar datos.
 */
@Component
@ConditionalOnProperty(name = "app.datos-demo", havingValue = "true", matchIfMissing = true)
public class DatosDemo implements CommandLineRunner {

    private final UsuarioRepository usuarios;
    private final UsuarioService usuarioService;
    private final ProductoRepository productos;
    private final ProductoService productoService;

    public DatosDemo(UsuarioRepository usuarios, UsuarioService usuarioService,
                     ProductoRepository productos, ProductoService productoService) {
        this.usuarios = usuarios;
        this.usuarioService = usuarioService;
        this.productos = productos;
        this.productoService = productoService;
    }

    @Override
    public void run(String... args) {
        crear("Administrador", "Nova", "admin@novasneakers.cl", "Admin123", "ADMINISTRADOR");
        crear("Vendedor", "Nova", "vendedor@novasneakers.cl", "Vendedor123", "VENDEDOR");
        crear("Usuario", "Nova", "usuario@novasneakers.cl", "Usuario123", "CLIENTE");

        // El catálogo solo se carga cuando la tabla está vacía.
        if (productos.count() == 0) {
            cargarCatalogo();
        }
    }

    private void crear(String nombre, String apellido, String correo, String password, String rol) {
        if (!usuarios.existsByCorreo(correo)) {
            usuarioService.crearConPerfil(nombre, apellido, correo, password, rol);
        }
    }

    private void cargarCatalogo() {
        producto("NS-001", "Nova Air Street", "Zapatilla urbana de diseño moderno para uso diario.", 59990, 12, "Urbanas", "Unisex", "img/productos/nova-air-street-v2.jpg");
        producto("NS-002", "Nova Runner Pro", "Zapatilla deportiva pensada para running y actividad diaria.", 69990, 8, "Running", "Unisex", "img/productos/nova-runner-pro-v2.jpg");
        producto("NS-003", "Nova Court X", "Modelo deportivo con diseño inspirado en el básquetbol.", 79990, 5, "Basketball", "Unisex", "img/productos/nova-court-x-v2.jpg");
        producto("NS-004", "Nova Motion", "Modelo versátil para entrenamiento y actividad física.", 64990, 10, "Training", "Unisex", "img/productos/nova-motion-v2.jpg");
        producto("NS-005", "Nova Street One", "Zapatilla urbana cómoda para combinar con distintos estilos.", 54990, 15, "Urbanas", "Unisex", "img/productos/nova-street-one-v2.jpg");
        producto("NS-006", "Nova Runner Max", "Modelo deportivo para quienes buscan comodidad al correr.", 74990, 7, "Running", "Unisex", "img/productos/nova-runner-max-v2.jpg");
        producto("NS-007", "Nova Dunk", "Zapatilla de básquetbol de caña alta, con soporte y suela de tracción.", 84990, 4, "Basketball", "Unisex", "img/productos/nova-dunk-v2.jpg");
        producto("NS-008", "Nova Training Plus", "Zapatilla versátil para sesiones de entrenamiento.", 68990, 9, "Training", "Unisex", "img/productos/nova-training-plus-v2.jpg");
        producto("NS-009", "Nova Street Sand", "Zapatilla urbana en tonos arena para un estilo diario y versátil.", 57990, 11, "Urbanas", "Unisex", "img/productos/nova-street-sand-v2.jpg");
        producto("NS-010", "Nova Runner Red", "Zapatilla de running con combinación roja y negra para actividad diaria.", 72990, 8, "Running", "Unisex", "img/productos/nova-runner-red-v2.jpg");
        producto("NS-011", "Nova Court Purple", "Zapatilla de básquetbol en tonos púrpura con diseño deportivo.", 81990, 6, "Basketball", "Unisex", "img/productos/nova-court-purple-v2.jpg");
        producto("NS-012", "Nova Motion Orange", "Zapatilla de entrenamiento con detalles naranjas y diseño dinámico.", 66990, 10, "Training", "Unisex", "img/productos/nova-motion-orange-v2.jpg");
        producto("NS-W01", "Nova Aura Street", "Zapatilla urbana femenina de diseño moderno y cómodo para uso diario.", 64990, 10, "Urbanas", "Mujer", "img/productos/mujer/nova-aura-street.jpg");
        producto("NS-W02", "Nova City Pearl", "Zapatilla urbana femenina de líneas limpias y estilo versátil.", 67990, 8, "Urbanas", "Mujer", "img/productos/mujer/nova-city-pearl.jpg");
        producto("NS-W03", "Nova Street Bloom", "Zapatilla urbana femenina con detalles suaves y acabado contemporáneo.", 62990, 12, "Urbanas", "Mujer", "img/productos/mujer/nova-street-bloom.jpg");
        producto("NS-W04", "Nova Urban Sand", "Zapatilla urbana femenina en tonos arena para looks diarios.", 65990, 9, "Urbanas", "Mujer", "img/productos/mujer/nova-urban-sand.jpg");
        producto("NS-W05", "Nova Run Flow", "Zapatilla femenina para running y actividad diaria con sensación ligera.", 72990, 9, "Running", "Mujer", "img/productos/mujer/nova-run-flow.jpg");
        producto("NS-W06", "Nova Run Breeze", "Modelo femenino de running pensado para comodidad y movimiento.", 74990, 7, "Running", "Mujer", "img/productos/mujer/nova-run-breeze.jpg");
        producto("NS-W07", "Nova Run Pulse", "Zapatilla femenina de running con diseño dinámico y deportivo.", 76990, 6, "Running", "Mujer", "img/productos/mujer/nova-train-rose.jpg");
        producto("NS-W08", "Nova Run Active", "Modelo femenino para entrenamientos y carreras de ritmo diario.", 73990, 10, "Running", "Mujer", "img/productos/mujer/nova-training-pulse.jpg");
        producto("NS-W09", "Nova Train Flex", "Zapatilla femenina de training para movimientos variados.", 69990, 8, "Training", "Mujer", "img/productos/mujer/nova-train-flex.jpg");
        producto("NS-W10", "Nova Train Move", "Modelo femenino de entrenamiento con soporte y diseño activo.", 71990, 7, "Training", "Mujer", "img/productos/mujer/nova-train-move.jpg");
        producto("NS-W11", "Nova Train Core", "Zapatilla femenina de training de estilo sobrio y versátil.", 68990, 11, "Training", "Mujer", "img/productos/mujer/nova-train-core.jpg");
        producto("NS-W12", "Nova Train Energy", "Modelo femenino de entrenamiento con detalles llamativos.", 72990, 6, "Training", "Mujer", "img/productos/mujer/nova-train-energy.jpg");
        producto("NS-W13", "Nova Court Elite", "Zapatilla femenina de básquetbol con soporte y amortiguación para juego dinámico.", 89990, 8, "Basketball", "Mujer", "img/productos/mujer/nova-court-elite.jpg");
        producto("NS-W14", "Nova Dunk Pro", "Modelo femenino de básquetbol de caña alta con ajuste firme y suela de tracción.", 92990, 6, "Basketball", "Mujer", "img/productos/mujer/nova-dunk-pro.jpg");
        producto("NS-W15", "Nova Hoops Mid", "Zapatilla femenina de básquetbol de media caña para movimientos rápidos.", 87990, 10, "Basketball", "Mujer", "img/productos/mujer/nova-hoops-mid.jpg");
        producto("NS-W16", "Nova Jump Force", "Modelo femenino de básquetbol con estructura deportiva y buena tracción.", 90990, 7, "Basketball", "Mujer", "img/productos/mujer/nova-jump-force.jpg");
        producto("NS-K01", "Nova Kids Street", "Zapatilla infantil urbana cómoda para el día a día.", 39990, 12, "Urbanas", "Niños", "img/productos/ninos/nova-kids-01.jpg");
        producto("NS-K02", "Nova Kids Play", "Modelo infantil urbano pensado para juegos y actividades diarias.", 37990, 14, "Urbanas", "Niños", "img/productos/ninos/nova-kids-02.jpg");
        producto("NS-K03", "Nova Kids Urban", "Zapatilla infantil urbana resistente y versátil.", 41990, 10, "Urbanas", "Niños", "img/productos/ninos/nova-kids-03.jpg");
        producto("NS-K04", "Nova Kids Fresh", "Modelo infantil urbano de diseño fresco y liviano.", 38990, 13, "Urbanas", "Niños", "img/productos/ninos/nova-kids-04.jpg");
        producto("NS-K05", "Nova Kids Run", "Zapatilla infantil para running y actividad física.", 42990, 9, "Running", "Niños", "img/productos/ninos/nova-kids-05.jpg");
        producto("NS-K06", "Nova Kids Sprint", "Modelo infantil deportivo para movimiento y carrera.", 44990, 8, "Running", "Niños", "img/productos/ninos/nova-kids-06.jpg");
        producto("NS-K07", "Nova Kids Dash", "Zapatilla infantil de running con diseño dinámico.", 43990, 11, "Running", "Niños", "img/productos/ninos/nova-kids-07.jpg");
        producto("NS-K08", "Nova Kids Speed", "Modelo infantil deportivo para juegos activos.", 45990, 7, "Running", "Niños", "img/productos/ninos/nova-kids-08.jpg");
        producto("NS-K09", "Nova Kids Court", "Zapatilla infantil de básquetbol con soporte deportivo.", 47990, 8, "Basketball", "Niños", "img/productos/ninos/nova-kids-09.jpg");
        producto("NS-K10", "Nova Kids Dunk", "Modelo infantil inspirado en el básquetbol urbano.", 49990, 6, "Basketball", "Niños", "img/productos/ninos/nova-kids-10.jpg");
        producto("NS-K11", "Nova Kids Hoops", "Zapatilla infantil para básquetbol y actividad diaria.", 48990, 9, "Basketball", "Niños", "img/productos/ninos/nova-kids-11.jpg");
        producto("NS-K12", "Nova Kids Jump", "Modelo infantil de básquetbol con diseño energético.", 50990, 7, "Basketball", "Niños", "img/productos/ninos/nova-kids-12.jpg");
        producto("NS-K13", "Nova Kids Power", "Zapatilla infantil de training con soporte, ajuste seguro y diseño deportivo.", 44990, 9, "Training", "Niños", "img/productos/ninos/nova-kids-13.jpg");
        producto("NS-K14", "Nova Kids Move", "Modelo infantil de training pensado para movimiento y actividad física.", 43990, 11, "Training", "Niños", "img/productos/ninos/nova-kids-14.jpg");
        producto("NS-K15", "Nova Kids Active", "Zapatilla infantil de training con estructura estable y amortiguación deportiva.", 45990, 8, "Training", "Niños", "img/productos/ninos/nova-kids-15.jpg");
        producto("NS-K16", "Nova Kids Flex", "Modelo infantil de training flexible y liviano para actividades diarias.", 42990, 10, "Training", "Niños", "img/productos/ninos/nova-kids-16.jpg");
    }

    private void producto(String codigo, String nombre, String descripcion, int precio, int stock,
                          String categoria, String publico, String imagen) {
        productoService.crear(new ProductoRequest(codigo, nombre, descripcion, precio, stock, categoria, publico, imagen));
    }
}
