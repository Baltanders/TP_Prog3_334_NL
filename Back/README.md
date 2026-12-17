# FerreAuto: back (API + back office)

Servidor Express con Sequelize (MySQL). Sirve la API JSON que usa el front del cliente
y las pantallas EJS del administrador.

## Cómo pasarlo al repo

Lo más simple es borrar el contenido de la carpeta `Back/` del repo y copiar esta carpeta entera.
Si preferís copiar encima, borrá a mano lo que ya no se usa: `src/api/models/product.models.js`,
`src/views/get.ejs`, `post.ejs`, `put.ejs`, `delete.ejs`, `src/public/js/get.js`, `post.js`, `put.js`,
`delete.js` y el `package-lock.json` viejo (npm arma uno nuevo).

## Cómo ponerlo en marcha

1. Tener MySQL corriendo (XAMPP, MySQL Workbench o el que uses).
2. Copiar `.env.example` como `.env` y completar `DB_USER`, `DB_PASSWORD` y `SESSION_KEY`.
3. Instalar y cargar los datos de ejemplo:

   ```
   npm install
   npm run seed
   ```

   El seed crea la base `ferreauto` si no existe, crea las tablas, carga 24 productos
   (12 herramientas y 12 consumibles, uno inactivo) y el administrador de demo del `.env`.
   `npm run seed:reset` borra todo y empieza de cero.
4. Levantar el servidor:

   ```
   npm run dev
   ```

5. Back office: http://localhost:3000/login (el botón **Acceso rápido** completa el admin de demo).
6. Front del cliente: abrir `Front-cliente/index.html` con Live Server. Su `js/config.js`
   tiene que apuntar a `http://localhost:3000` y tener `USAR_MOCK: false`.

## Tablas (las crea Sequelize)

| Tabla | Para qué |
|---|---|
| productos | nombre, precio, categoría (herramientas o consumibles), imagen, activo |
| ventas | cliente, fecha, total |
| ventas_productos | tabla intermedia de la relación muchos a muchos: cantidad y precio unitario |
| usuarios | administradores (la contraseña se guarda hasheada con bcrypt) |
| encuestas | opinión, email, puntuación, recomienda, imagen, fecha |
| logs_login | cada intento de login del back office (para la pantalla de registros) |

## Endpoints

Públicos (los usa el front del cliente):

| Método | Ruta | Qué hace |
|---|---|---|
| GET | /api/products?categoria=&page=&limit= | Productos activos, paginados: `{ total, page, pages, payload }` |
| GET | /api/products/:id | Un producto activo (404 si no existe o está inactivo) |
| POST | /api/sales | Registra la venta. Body `{ cliente, items: [{ id, cantidad }] }`. El total se calcula con los precios de la base |
| POST | /api/surveys | Guarda la encuesta (multipart: opinion, email, puntuacion, recomienda, venta_id, imagen opcional) |

Solo administrador (piden sesión iniciada; sin sesión devuelven 401):

| Método | Ruta | Qué hace |
|---|---|---|
| POST | /api/products | Alta con imagen (multipart: nombre, precio, categoria, imagen) |
| PUT | /api/products/:id | Modificación (imagen opcional; también acepta `activo`) |
| PATCH | /api/products/:id/estado | Baja lógica o reactivación. Body `{ "activo": false }` |
| DELETE | /api/products/:id | Baja lógica (no borra la fila) |
| GET | /api/sales | Ventas con sus productos |
| GET | /api/sales/:id | Una venta con sus productos |
| GET | /api/sales/excel | Descarga el listado de ventas en Excel (hoja de ventas y hoja de detalle) |
| GET | /api/surveys | Encuestas |
| GET | /api/surveys/excel | Descarga las encuestas en Excel |
| POST | /api/users | Crea un administrador `{ nombre, email, password }`. El primero se puede crear sin sesión; después hace falta estar logueado. 409 si el email ya existe |

Las imágenes subidas quedan en `uploads/` y se sirven en `/uploads/...`.

## Back office

| Pantalla | Ruta | Qué tiene |
|---|---|---|
| Login | /login | Email y contraseña contra la base, botón de acceso rápido. Cada intento queda en el log |
| Dashboard | /dashboard/index | Todos los productos separados por tipo. Editar, Eliminar (baja lógica) y Activar, con modal de confirmación. Descarga de ventas en Excel. Formulario para crear otro administrador |
| Alta de producto | /dashboard/productos/nuevo | Formulario con imagen y vista previa. Al guardar vuelve al dashboard |
| Editar producto | /dashboard/productos/:id/editar | El mismo formulario con los datos cargados; la imagen es opcional. Al guardar vuelve al dashboard |
| Registros | /dashboard/registros | 10 productos más vendidos, 10 ventas más caras, log de inicios de sesión, ventas por categoría, ventas por día y resumen de encuestas. Descarga de encuestas en Excel |
