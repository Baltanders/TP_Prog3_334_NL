# FerreAuto: front del autoservicio (cliente)

Front del cliente para el TP de Programación III, rubro ferretería con dos categorías: **herramientas** y **consumibles**. Es HTML, CSS y JavaScript sin frameworks.

## Pantallas

| Archivo | Pantalla |
|---|---|
| `index.html` | Bienvenida: pide el nombre y no deja seguir sin él |
| `productos.html` | Productos activos por categoría, paginados, con agregar, sumar, restar y quitar |
| `detalle.html?id=5` | Detalle de un producto, toma el id de la URL (extra de final) |
| `carrito.html` | Carrito con cantidades, eliminar, vaciar, total y modal de confirmación |
| `ticket.html` | Ticket con productos, cliente, fecha y empresa, descarga en PDF y botón Salir |
| `encuesta.html` | Encuesta con textarea, email, checkbox, slider y archivo, validación, omitir y modal de gracias (extra de final) |

Todas tienen logo, nombre de la app, nombres de los alumnos, barra de navegación, botón al login del admin y botón de tema claro/oscuro (se guarda en `localStorage`). El diseño es responsive y en celular la barra se abre con el botón ☰.

## Antes de entregar

1. En `js/config.js` completar `ALUMNOS` con el nombre y apellido, y si quieren cambiar `APP_NOMBRE` y `EMPRESA`.
2. `USAR_MOCK` tiene que quedar en `false`. En `true` usa los productos de `js/mock.js` y no llama al back (sirve para probar el front solo).
3. `API_URL` es la dirección del back (por defecto `http://localhost:3000`).
4. Abrir el front con un servidor estático (por ejemplo la extensión Live Server de VS Code). Abriendo el archivo con doble clic algunos navegadores bloquean el `fetch`.

jsPDF está incluido en `js/vendor/`, así que el PDF funciona sin internet.

## Lo que el back tiene que ofrecer

El front espera estos endpoints. Los campos de producto van en español: `id`, `nombre`, `precio`, `categoria`, `imagen`, `activo`.

### `GET /api/products?categoria=herramientas&page=1&limit=6`

Solo productos **activos** de esa categoría.

```json
{ "total": 11, "page": 1, "pages": 2, "payload": [ { "id": 1, "nombre": "Martillo", "precio": 8900, "categoria": "herramientas", "imagen": "/uploads/martillo.jpg", "activo": 1 } ] }
```

### `GET /api/products/:id`

`{ "payload": { ...producto } }`, o 404 si no existe o está inactivo.

### `POST /api/sales`

Body JSON: `{ "cliente": "Ana", "items": [ { "id": 1, "cantidad": 2 } ] }`

El back calcula el total con los precios de la BD y guarda la venta con sus productos (relación muchos a muchos). Respuesta 201:

```json
{ "message": "Venta registrada", "payload": { "id": 15, "total": 17800, "fecha": "2026-12-17T03:45:00.000Z" } }
```

### `POST /api/surveys`

`multipart/form-data` con `opinion`, `email`, `puntuacion` (1 a 10), `recomienda` (0 o 1), `fecha`, `venta_id` (si hay) e `imagen` (archivo opcional, se guarda con multer). Respuesta 201 con `{ "message": "..." }`.

### Imágenes

La `imagen` puede venir como `/uploads/archivo.jpg`. El back tiene que servir esa carpeta, por ejemplo `app.use("/uploads", express.static(join(__dirname, "uploads")))`. Si una imagen no carga, el front muestra una genérica.

Los errores conviene devolverlos como `{ "message": "..." }`: el front muestra ese texto.
