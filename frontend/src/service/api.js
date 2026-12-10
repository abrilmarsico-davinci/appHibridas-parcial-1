const API_URL = import.meta.env.VITE_API_URL;

// Lee la respuesta de la API y, si hubo un error, lanza un Error con el mensaje
// del backend. En "error.errors" quedan los errores por campo ({ campo: 'mensaje' }).
async function procesarRespuesta(response, mensajePorDefecto) {
    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(data?.message || mensajePorDefecto);
        error.status = response.status;
        error.errors = data?.errors || {};
        throw error;
    }

    return data;
}

// Petición pública (no necesita token)
async function fetchPublico(endpoint, mensajeError) {
    let response;
    try {
        response = await fetch(`${API_URL}${endpoint}`);
    } catch {
        throw new Error('No se pudo conectar con el servidor. Revisá tu conexión.');
    }
    return procesarRespuesta(response, mensajeError);
}

// Petición privada: agrega el JWT en el header Authorization
export async function fetchPrivado(endpoint, options = {}) {
    const token = sessionStorage.getItem('token');
    if (!token) {
        throw new Error('No existe una sesión activa');
    }

    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${token}`);
    if (options.body) {
        headers.set('Content-Type', 'application/json');
    }

    let response;
    try {
        response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    } catch {
        throw new Error('No se pudo conectar con el servidor. Revisá tu conexión.');
    }

    if (response.status === 401) {
        throw new Error('La sesión es inválida o expiró. Volvé a iniciar sesión.');
    }

    if (response.status === 403) {
        throw new Error('Acceso no permitido');
    }

    return procesarRespuesta(response, 'Error del servidor');
}

/* ---------- Autenticación ---------- */

export async function iniciarSesion(email, password) {
    let response;
    try {
        response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
    } catch {
        throw new Error('No se pudo conectar con el servidor. Revisá tu conexión.');
    }
    return procesarRespuesta(response, 'No se pudo iniciar sesión');
}

export async function registrarUsuario(name, email, password) {
    let response;
    try {
        response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
    } catch {
        throw new Error('No se pudo conectar con el servidor. Revisá tu conexión.');
    }
    return procesarRespuesta(response, 'No se pudo realizar el registro');
}

export async function obtenerPerfil() {
    return fetchPrivado('/api/auth/me');
}

/* ---------- Películas ---------- */

// filtros: { active, genre, title }
export async function obtenerPeliculas(filtros = {}) {
    const params = new URLSearchParams();
    Object.entries(filtros).forEach(([clave, valor]) => {
        if (valor !== undefined && valor !== '') params.append(clave, valor);
    });
    const query = params.toString() ? `?${params.toString()}` : '';
    return fetchPublico(`/api/movies${query}`, 'No se pudieron obtener las películas');
}

export async function obtenerPelicula(id) {
    return fetchPublico(`/api/movies/${id}`, 'No se pudo obtener la película');
}

export async function crearPelicula(pelicula) {
    return fetchPrivado('/api/movies', { method: 'POST', body: JSON.stringify(pelicula) });
}

export async function actualizarPelicula(id, pelicula) {
    return fetchPrivado(`/api/movies/${id}`, { method: 'PUT', body: JSON.stringify(pelicula) });
}

export async function eliminarPelicula(id) {
    return fetchPrivado(`/api/movies/${id}`, { method: 'DELETE' });
}

/* ---------- Géneros ---------- */

export async function obtenerGeneros(soloActivos = false) {
    const query = soloActivos ? '?active=true' : '';
    return fetchPublico(`/api/genres${query}`, 'No se pudieron obtener los géneros');
}

export async function obtenerGenero(id) {
    return fetchPublico(`/api/genres/${id}`, 'No se pudo obtener el género');
}

export async function obtenerPeliculasDeGenero(id) {
    return fetchPublico(`/api/genres/${id}/movies`, 'No se pudieron obtener las películas del género');
}

export async function crearGenero(genero) {
    return fetchPrivado('/api/genres', { method: 'POST', body: JSON.stringify(genero) });
}

export async function actualizarGenero(id, genero) {
    return fetchPrivado(`/api/genres/${id}`, { method: 'PUT', body: JSON.stringify(genero) });
}

export async function eliminarGenero(id) {
    return fetchPrivado(`/api/genres/${id}`, { method: 'DELETE' });
}

/* ---------- Usuarios (solo admin) ---------- */

export async function obtenerUsuarios() {
    return fetchPrivado('/api/users');
}

export async function obtenerUsuario(id) {
    return fetchPrivado(`/api/users/${id}`);
}

export async function crearUsuario(usuario) {
    return fetchPrivado('/api/users', { method: 'POST', body: JSON.stringify(usuario) });
}

export async function actualizarUsuario(id, usuario) {
    return fetchPrivado(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(usuario) });
}

export async function eliminarUsuario(id) {
    return fetchPrivado(`/api/users/${id}`, { method: 'DELETE' });
}
