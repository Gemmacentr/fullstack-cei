# Bologna Parvenza – Agenda semanal de eventos

Proyecto fullstack del Máster de Diseño y Desarrollo Web (CEI) · Gemma Centrone

Agenda web con los eventos de Bologna semana a semana, creada a partir de la comunidad de Instagram [@bologna_parvenza](https://www.instagram.com/bologna_parvenza/). El público consulta y filtra los eventos sin registrarse; los organizadores con suscripción acceden con login para crear, editar y eliminar sus propios eventos.

**Stack:** React · Node.js · Express · MongoDB Atlas · Vercel

## Estructura del repositorio

| Carpeta | Contenido |
| --- | --- |
| `docs/` | Documentación: idea del proyecto y análisis de referencias |
| `design/` | Diseño de la interfaz (Google Stitch) |
| `data/schema/` | Modelo de datos (PEC 1): campos, tipos, obligatorios y relaciones |
| `data/seed/` | Datos de prueba cargados en MongoDB Atlas (PEC 2) |
| `backend/` | API REST con Node.js, Express y MongoDB Atlas (PEC 3) |
| `frontend/` | Interfaz con React, Vite y Tailwind CSS conectada a la API (PEC 4) |

## PEC 1 – Investigación, diseño y arquitectura de datos

- **Idea y referencias:** [docs/pec1-idea-referencias.pdf](docs/pec1-idea-referencias.pdf)
- **Diseño en Google Stitch:** [ver proyecto en Stitch](https://stitch.withgoogle.com/projects/13932656277757693528) (requiere iniciar sesión con una cuenta de Google)
- **Código exportado de Stitch:** [design/DESKTOP](design/DESKTOP) · [design/MOBILE](design/MOBILE) (HTML y captura de cada pantalla)
- **Base de datos:** [data/schema/users.json](data/schema/users.json) · [data/schema/events.json](data/schema/events.json). Propuesta generada con ayuda de IA (Claude) y revisada manualmente.

### Capturas

| Home | Detalle |
| --- | --- |
| ![Home](design/DESKTOP/stitch_bologna_parvenza_eventi/home_questa_settimana_a_bologna/screen.png) | ![Detalle](design/DESKTOP/stitch_bologna_parvenza_eventi/dettaglio_evento_parvenza_trash_night/screen.png) |
| **Área del organizador** | **Eliminar evento** |
| ![Área del organizador](design/DESKTOP/stitch_bologna_parvenza_eventi/i_miei_eventi_dashboard_organizzatore/screen.png) | ![Eliminar](design/DESKTOP/stitch_bologna_parvenza_eventi/elimina_evento_conferma_rimozione/screen.png) |


## Diseño en Google Stitch

| Pantalla | Descripción | CRUD |
| --- | --- | --- |
| **Home** | Página principal pública. Hero con el título "Questa settimana a Bologna", selector de días de la semana, buscador y filtros por categoría. Debajo, listado de eventos en tarjetas con imagen, categoría, precio, fecha, lugar y botón "Vedi dettaglio". | Listar |
| **Dettaglio** | Ficha completa de un evento: imagen principal, galería, título, organizador, fecha y horario, local y barrio, precio y condiciones de entrada, descripción, programa de la noche, preguntas frecuentes y mapa para llegar. Si el usuario es el organizador del evento, aparece un panel con los botones "Modifica" y "Elimina". | Ver |
| **Categorie** | Índice de las seis categorías (Conciertos, Fiestas, Cine, Exposiciones, Mercados, Otros) en tarjetas con imagen y número de eventos de la semana. Al pulsar una categoría se vuelve al listado filtrado. | Listar (filtrado) |
| **Login** | Acceso para organizadores con email y contraseña. No hay registro público: las cuentas las da de alta la administradora, y la pantalla explica cómo solicitar una. | — |
| **Schermata organizzatore** | Área privada del organizador: datos del local, estadísticas básicas, botón "Nuovo evento" y lista de sus eventos (publicados y borradores) con los botones "Modifica" y "Elimina" en cada uno. | Listar (privado) |
| **Crea evento** | Formulario de creación dividido en bloques: datos básicos (título, descripción, categoría), fecha y horario de inicio y fin, local, dirección y barrio, precio o casilla "Gratis" e imagen del cartel. Botones "Annulla" y "Pubblica evento". | Añadir |
| **Modifica evento** | El mismo formulario que "Crea evento", con los datos del evento precargados, vista previa del cartel y botones "Aggiorna evento" y "Annulla". | Editar |
| **Elimina evento** | Diálogo de confirmación sobre el área del organizador: aviso de que la acción es irreversible, resumen del evento y botones "Annulla e torna indietro" y "Elimina definitivamente". | Eliminar |
| **Organizzatore – Evento aggiunto** | Área del organizador después de publicar un evento: aviso verde "Evento aggiunto con successo" y el nuevo evento al principio de la lista (simulación del resultado de "Añadir"). | Añadir (resultado) |
| **Organizzatore – Evento eliminato** | Área del organizador después de eliminar un evento: aviso verde "Evento eliminato con successo" y un evento menos en la lista (simulación del resultado de "Eliminar"). | Eliminar (resultado) |
| **404** | Página de error con el tono irónico de la marca ("Ti sei perso sotto i portici?") y botones para volver a los eventos o a las categorías. | — |

Todas las pantallas comparten el mismo header (logo, menú "Eventi" / "Categorie", selector de idioma IT · ES · EN y botón "Accedi") y el mismo footer. Las pantallas del organizador sustituyen "Accedi" por el nombre del local y "Logout".

**Versión móvil:** las pantallas principales tienen también una versión móvil (390 px) con menú hamburguesa, tarjetas en una sola columna y formularios a una columna. Es una propuesta inicial del diseño responsive, que se desarrollará en la PEC 4.

## PEC 2 – Base de datos en MongoDB Atlas

Base de datos desplegada en **MongoDB Atlas** (clúster gratuito M0, `Cluster0`) con la base de datos `bologna_parvenza` y dos colecciones:

| Colección | Documentos | Contenido |
| --- | --- | --- |
| `users` | 4 | Una administradora y tres organizadores (uno con la suscripción caducada). Contraseñas guardadas cifradas con bcrypt. |
| `events` | 12 | Eventos de las seis categorías, gratuitos y de pago, publicados y un borrador. |

- **Datos de prueba:** [data/seed/users.json](data/seed/users.json) · [data/seed/events.json](data/seed/events.json) (formato MongoDB Extended JSON: `$oid` y `$date`, para que Atlas guarde los `_id` como ObjectId y las fechas como Date).
- **Modelo de datos:** [data/schema/](data/schema/) (campos, tipos, obligatorios / opcionales y relaciones).
- **Relación:** cada evento guarda en `organizer` el `_id` del usuario que lo ha creado (referencia `events.organizer` → `users._id`, uno a muchos).
- **Cadena de conexión** (sin contraseña real):

```
mongodb+srv://gemmacentrone2_db_user:<db_password>@cluster0.kt76qwf.mongodb.net/bologna_parvenza
```

La contraseña real no se publica: en la PEC 3 irá en un archivo `.env` excluido de GitHub.

### Capturas de Atlas

| Colección `events` | Colección `users` |
| --- | --- |
| ![events](docs/pec2/atlas-events.png) | ![users](docs/pec2/atlas-users.png) |

## PEC 3 – API REST con Node.js y Express

API RESTful sobre la base de datos de la PEC 2, conectada a MongoDB Atlas y desplegada en Vercel.

- **Código:** [backend/](backend/)
- **API desplegada:** https://bolognaparvenzavercel.vercel.app
- **Pruebas:** [backend/requests.http](backend/requests.http) (REST Client) · [backend/bologna_parvenza.postman.json](backend/bologna_parvenza.postman.json) (Postman / Thunder Client)

### Estructura

| Archivo | Contenido |
| --- | --- |
| `index.js` | Servidor Express: rutas, middleware de autorización (JWT) y middlewares de error 400 / 404 / 500 |
| `db.js` | Conexión a MongoDB Atlas y funciones de consulta, creación, modificación y borrado |
| `.env.example` | Variables de entorno necesarias (sin valores reales) |
| `requests.http` / `bologna_parvenza.postman.json` | Pruebas de todos los endpoints |

### Modelos

| Colección | Campos |
| --- | --- |
| `users` | `name`, `email`, `password` (cifrada con bcrypt) |
| `events` | `title`, `category`, `description`, `startDate`, `address`, `organizer` (id del usuario que lo crea) |

### Endpoints

Base: `/bologna_parvenza`. Todas las rutas, salvo el login, necesitan el header `Authorization: Bearer <token>`.

| Método | Ruta | Qué hace |
| --- | --- | --- |
| POST | `/login` | Login con email y contraseña. Devuelve un token JWT |
| GET | `/users` | Obtener todos los usuarios |
| POST | `/user` | Crear un usuario (contraseña cifrada con bcrypt) |
| PUT | `/users/:id` | Actualizar un usuario |
| DELETE | `/users/:id` | Eliminar un usuario |
| GET | `/events` | Obtener todos los eventos |
| GET | `/events/:id` | Obtener un evento concreto |
| POST | `/event` | Crear un evento |
| PUT | `/events/:id` | Actualizar un evento |
| DELETE | `/events/:id` | Eliminar un evento |

**Respuestas:** todas en JSON. `201` al crear, `204` al actualizar o eliminar, `400` si la petición no es válida, `401` sin token o con credenciales incorrectas, `404` si la ruta o el documento no existen y `500` si hay un error en el servidor.

### Flujo de la API

```mermaid
flowchart LR
    C[Cliente] --> L[POST /login]
    L -->|token JWT| C
    C -->|Bearer token| A{autorizar}
    A -->|token no válido| E401[401]
    A -->|token válido| R[Rutas users / events]
    R --> D[(MongoDB Atlas)]
    D --> R
    R -->|JSON| C
    R -->|error| E[Middleware 400 / 500]
    C -->|ruta inexistente| N[Middleware 404]
```

### Instalación y ejecución en local

```bash
cd backend
npm install
cp .env.example .env   # y rellenar los valores reales
npm run dev            # o npm start
```

### Variables de entorno

| Variable | Descripción |
| --- | --- |
| `MONGO_URL` | Cadena de conexión de MongoDB Atlas |
| `SECRET` | Clave para firmar los tokens JWT |
| `PORT` | Puerto del servidor en local (por ejemplo `8000`) |

### Despliegue en Vercel
Proyecto desplegado con **Vercel CLI** (`vercel --prod` desde la carpeta `backend`), con `MONGO_URL` y `SECRET` configuradas en *Environment Variables*. En MongoDB Atlas, *Network Access* permite el acceso desde cualquier IP (`0.0.0.0/0`), necesario porque las IP de Vercel cambian.
Proyecto subido a Vercel directamente desde la carpeta (Vercel Drop), con `MONGO_URL` y `SECRET` configuradas en *Environment Variables*. En MongoDB Atlas, *Network Access* permite el acceso desde cualquier IP (`0.0.0.0/0`), necesario porque las IP de Vercel cambian.

## PEC 4 – Frontend con React conectado a la API

Interfaz de Bologna Parvenza desarrollada con **React + Vite + Tailwind CSS**. Los eventos ya no están escritos en el HTML: se obtienen de MongoDB Atlas a través de la API REST de la PEC 3.

- **Código:** [frontend/](frontend/)
- **Frontend desplegado:** https://bologna-parvenza-frontend.vercel.app
- **API (backend PEC 3):** https://bolognaparvenzavercel.vercel.app · código en [backend/](backend/)

### Funcionalidades

| Pantalla | Ruta | Operación con la API |
| --- | --- | --- |
| Home | `/` | **GET** `/events`: listado de eventos en tarjetas |
| Detalle | `/event/:id` | **GET** `/events/:id` |
| Login | `/login` | **POST** `/login`: guarda el token JWT en `localStorage` |
| Mis eventos | `/organizer` | **GET** `/events`, filtrando los eventos del organizador (`organizer` = id del token) |
| Nuevo evento | `/organizer/new` | **POST** `/event` con formulario controlado y token en el header `Authorization` |
| 404 | `*` | — |

- **Estados de carga y error** en todas las pantallas que piden datos (`useState` + `useEffect`).
- **Formulario controlado**: cada campo está vinculado al estado con `value` y `onChange`. El botón "Pubblica evento" se activa solo cuando todos los campos obligatorios están rellenados.
- **Tras crear un evento** se redirige al panel del organizador, que vuelve a pedir la lista (GET): el nuevo evento aparece en el listado.
- **Rutas protegidas**: las páginas del organizador redirigen al login si no hay token.
- **Alertas globales**: un `AlertProvider` (Context API) muestra avisos de éxito o error en cualquier página (login, creación de eventos).
- **Navbar condicional**: con sesión iniciada muestra el área del organizador y el botón "Logout".

### Mejoras en el backend (PEC 3)

- `GET /events` y `GET /events/:id` pasan a ser **públicas**, porque el público consulta la agenda sin registrarse.
- `POST /event` valida que ningún campo obligatorio esté vacío (`400`) y guarda el autor en el campo `organizer`.
- Todos los `catch` devuelven una respuesta JSON con status `500`.

### Estructura

```
frontend/
├── .env.example            # VITE_API_URL
├── vercel.json             # redirige todas las rutas a index.html (React Router)
└── src/
    ├── services/api.js     # todas las llamadas a la API (fetch) y gestión del token
    ├── context/            # AlertProvider: alertas globales con Context API
    ├── components/
    │   ├── layout/         # Layout, Navbar, Footer
    │   ├── ui/             # Alert
    │   └── events/         # tarjeta de evento reutilizable
    ├── pages/              # Home, EventDetails, Login, Dashboard, CreateEvent, NotFound
    └── router/             # rutas y protección de las páginas privadas
```

Los colores y tipografías (Anton + Inter, morado `#891ab4`) son los del diseño de Google Stitch de la PEC 1, definidos como tokens de Tailwind en `src/index.css` (`@theme`).

### Flujo de la aplicación

```mermaid
flowchart TD
    U[Usuario] --> H[Home /]
    H -->|GET /events| API[(API Express + MongoDB Atlas)]
    H --> DET[Detalle /event/:id]
    DET -->|GET /events/:id| API
    U --> L[Login]
    L -->|POST /login| API
    API -->|token JWT| LS[localStorage]
    LS --> D[Mis eventos /organizer]
    D -->|GET /events + filtro organizer| API
    D --> N[Nuevo evento]
    N -->|POST /event + Bearer token| API
    API -->|201 Created| D
    N -->|error| A[Alerta de error]
```

### Instalación y ejecución en local

**Backend** (puerto 8000):

```bash
cd backend
npm install
cp .env.example .env   # MONGO_URL, SECRET, PORT
npm run dev
```

**Frontend** (puerto 5173):

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL
npm run dev
```

Para usar la API local en lugar de la desplegada: `VITE_API_URL=http://localhost:8000/bologna_parvenza`.

### Variables de entorno del frontend

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | URL base de la API, sin barra final. Ej.: `https://bolognaparvenzavercel.vercel.app/bologna_parvenza` |

Con Vite, solo las variables que empiezan por `VITE_` llegan al navegador. El archivo `.env` no se sube a GitHub; en Vercel la variable se configura en *Settings → Environment Variables* y hay que volver a desplegar, porque Vite la inserta en el código durante el build.

### Despliegue en Vercel

Proyecto independiente del backend, desplegado con **Vercel CLI**:

```bash
cd frontend
vercel                      # crea el proyecto (detecta Vite: build `vite build`, salida `dist`)
vercel env add VITE_API_URL
vercel --prod
```

El archivo `vercel.json` redirige todas las rutas a `index.html`, para que React Router funcione también al recargar páginas como `/event/:id`.

### Uso de IA

Parte de la maquetación (Navbar, panel del organizador, estilos del formulario) se generó con ayuda de IA (Claude) y se revisó y adaptó manualmente. La lógica de conexión con la API, el login, el formulario controlado y el sistema de alertas los he desarrollado yo con apoyo de explicaciones.

### Capturas

| Listado (GET) | Login |
| --- | --- |
| ![GET](docs/pec4/get-home.png) | ![Login](docs/pec4/login.png) |
| **Creación de evento (POST)** | **Evento creado** |
| ![POST](docs/pec4/post-formulario.png) | ![Creado](docs/pec4/evento-creado.png) |
| **Panel del organizador** | |
| ![Panel](docs/pec4/panel-organizador.png) | |
