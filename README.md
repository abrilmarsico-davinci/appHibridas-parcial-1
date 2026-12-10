# Películas App - Final Aplicaciones Híbridas

## Información del Proyecto

**Alumnas:** Cusinier Candela, Marsico Abril
**Materia:** Aplicaciones Híbridas
**Docente:** CRUZ, Jonathan Emanuel
**Comisión:** DWN4AV

## Descripción

Aplicación MERN (MongoDB, Express, React, Node.js) para gestionar un catálogo de películas y géneros.

- **FrontOffice (público):** catálogo de películas con búsqueda y filtro por género, detalle de cada película, listado de géneros, registro e inicio de sesión, y perfil del usuario.
- **BackOffice (administración):** panel en `/admin`, solo para usuarios con rol `admin`, con el CRUD completo de películas, géneros y usuarios.

## Deploy

- **Frontend:** https://peliculas-app-davinci.vercel.app
- **API:** https://peliculas-app-api-n1dx.onrender.com

Usuario administrador de prueba:

- Email: `admin@peliculas.com`
- Contraseña: `admin123`

## Requisitos Cumplidos

- Backend (API REST) y Frontend (React) separados
- Autenticación con JWT
- Base de datos MongoDB
- Usuarios con roles (`user` y `admin`)
- 2 entidades además de los usuarios: Películas y Géneros
- CRUD completo de películas, géneros y usuarios
- BackOffice (administración) y FrontOffice (parte pública)
- Validaciones en el backend (middleware + esquemas de Mongoose) y en el frontend (formularios)
- Rutas privadas (`ProtectedRoute`) y rutas por rol (`RoleRoute`)

## Tecnologías Utilizadas

### Backend
- Node.js y Express
- MongoDB y Mongoose
- jsonwebtoken (JWT) y bcrypt
- cors, dotenv y chalk

### Frontend
- React con componentes funcionales y hooks (`useState`, `useEffect`, `useContext`)
- React Router (rutas, `Outlet`, rutas protegidas)
- Context API para la sesión
- Fetch para consumir la API
- jwt-decode para leer el token
- Vite

## Estructura del Proyecto

```
appHibridas-parcial-1/
├── config/
│   └── db.js
├── controllers/
│   ├── AuthController.js
│   ├── GenreController.js
│   ├── MovieController.js
│   └── UserController.js
├── middlewares/
│   ├── authMiddleware.js      (verifica el JWT)
│   ├── roleMiddleware.js      (verifica el rol admin)
│   └── validators.js          (valida los datos del body)
├── models/
│   ├── User.js
│   ├── genre.js
│   └── movie.js
├── routes/
│   ├── index.js
│   ├── authRouter.js
│   ├── userRouter.js
│   ├── genreRouter.js
│   └── movieRouter.js
├── scripts/
│   └── seed.js                (crea el admin y datos de ejemplo)
├── public/
├── index.js
└── frontend/
    └── src/
        ├── components/        (layouts, rutas protegidas, formularios, tarjetas)
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/             (páginas públicas y privadas)
        │   └── admin/         (páginas del BackOffice)
        ├── service/
        │   └── api.js         (todas las llamadas a la API)
        ├── utils/
        │   └── validaciones.js
        ├── styles/
        ├── App.jsx
        └── main.jsx
```

## Instalación y Ejecución Local

### Backend

```bash
npm install
cp .env.example .env     # completar MONGODB_URI y SECRET_KEY
npm run seed             # crea el usuario admin, los géneros y las películas
npm run dev
```

El backend queda en `http://localhost:3000`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3000
npm run dev
```

El frontend queda en `http://localhost:5173`.

## Variables de Entorno

### Backend (`.env`)

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (por defecto 3000) |
| `MONGODB_URI` | Conexión a MongoDB (local o Atlas) |
| `SECRET_KEY` | Clave para firmar los JWT |
| `ADMIN_EMAIL` | Email del admin que crea `npm run seed` |
| `ADMIN_PASSWORD` | Contraseña del admin que crea `npm run seed` |
| `TMDB_API_KEY` | Clave de la API de TMDB. Con ella `npm run seed` carga pósters, sinopsis, tráilers, duración y puntajes reales |

### Frontend (`frontend/.env`)

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL del backend, sin `/api` al final |

## Datos de las películas (TMDB)

El script `npm run seed` carga 19 películas. Si en el `.env` está `TMDB_API_KEY`, consulta la API de [The Movie Database](https://www.themoviedb.org/) y completa cada una con su póster, sinopsis en español, tráiler de YouTube, duración, director y puntaje. Se puede correr varias veces: las películas que ya existen se actualizan por título.

Para obtener la clave: crear una cuenta en themoviedb.org → Configuración → API → solicitar una clave de desarrollador (es gratis) y copiar la "Clave de la API".

En el detalle de cada película el tráiler se muestra embebido. Desde el BackOffice se puede cargar o cambiar el póster (URL de imagen) y el tráiler (link de YouTube) de cualquier película.

Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.

## Endpoints de la API

### Autenticación
| Método | URI | Acceso |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/me` | Usuario autenticado |

### Películas
| Método | URI | Acceso |
|---|---|---|
| GET | `/api/movies` | Público. Filtros opcionales: `?active=true&genre=<id>&title=<texto>&year=<año>` |
| GET | `/api/movies/:id` | Público |
| POST | `/api/movies` | Admin |
| PUT | `/api/movies/:id` | Admin |
| DELETE | `/api/movies/:id` | Admin |

### Géneros
| Método | URI | Acceso |
|---|---|---|
| GET | `/api/genres` | Público. Filtros opcionales: `?active=true&name=<texto>` |
| GET | `/api/genres/:id` | Público |
| GET | `/api/genres/:id/movies` | Público |
| POST | `/api/genres` | Admin |
| PUT | `/api/genres/:id` | Admin |
| DELETE | `/api/genres/:id` | Admin (solo si no tiene películas) |

### Usuarios
| Método | URI | Acceso |
|---|---|---|
| GET | `/api/users` | Admin |
| GET | `/api/users/:id` | Admin |
| POST | `/api/users` | Admin |
| PUT | `/api/users/:id` | Admin |
| DELETE | `/api/users/:id` | Admin |

Las rutas protegidas necesitan el header `Authorization: Bearer <token>`.

## Validaciones

### Backend
- `middlewares/validators.js` valida cada body antes de llegar al controlador y responde `400` con el error de cada campo: `{ message, errors: { campo: 'mensaje' } }`.
- Los esquemas de Mongoose tienen tipos, obligatorios, mínimos, máximos y valores permitidos.
- Los controladores verifican IDs válidos, que el género exista, emails y nombres de género repetidos, y que un género con películas no se pueda borrar.

### Frontend
- `utils/validaciones.js` tiene las mismas reglas que el backend.
- Los formularios validan al salir de cada campo y al enviar, y muestran el error debajo de cada campo.
- Los errores que devuelve la API también se muestran por campo.
- Todas las vistas muestran estados de carga, error (con botón para reintentar) y listado vacío.

## Deploy

1. **Base de datos:** crear un cluster gratuito en MongoDB Atlas, un usuario de base de datos, y permitir el acceso desde cualquier IP (`0.0.0.0/0`). Copiar la cadena de conexión.
2. **Backend en Render** (Web Service gratuito):
   - Root Directory: vacío (la raíz del repositorio)
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Variables: `MONGODB_URI`, `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
   - Para crear el admin, correr `npm run seed` una vez en la computadora, con `MONGODB_URI` apuntando a Atlas.
3. **Frontend en Vercel:**
   - Root Directory: `frontend`
   - Framework: Vite
   - Variable: `VITE_API_URL` = URL de Render (sin `/api`)
   - El archivo `frontend/vercel.json` redirige todas las rutas a `index.html` para que funcione React Router al recargar.

El plan gratuito de Render apaga el servidor cuando no se usa, así que la primera petición puede tardar unos segundos.
