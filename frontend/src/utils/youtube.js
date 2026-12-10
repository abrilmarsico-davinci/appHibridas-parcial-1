// Saca el ID del video de un link de YouTube.
// Sirve para youtube.com/watch?v=ID, youtu.be/ID y youtube.com/embed/ID
export function obtenerIdYoutube(url) {
    if (!url) return null;
    const resultado = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
    return resultado ? resultado[1] : null;
}
