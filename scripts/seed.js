// Carga datos iniciales: usuario administrador, géneros y películas.
// Si en el .env está TMDB_API_KEY, completa cada película con datos reales
// de The Movie Database (póster, imagen de fondo, reparto, sinopsis, tráiler, duración, director y puntaje).
// Se puede correr varias veces: actualiza las películas que ya existen por título.
// Uso: npm run seed
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import chalk from 'chalk';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Genre from '../models/genre.js';
import Movie from '../models/movie.js';

dotenv.config();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGENES = 'https://image.tmdb.org/t/p/w500';
const TMDB_FONDOS = 'https://image.tmdb.org/t/p/w1280';
const TMDB_FOTOS = 'https://image.tmdb.org/t/p/w185';

const generos = [
    { name: 'Drama', description: 'Historias centradas en conflictos personales y emocionales.' },
    { name: 'Comedia', description: 'Películas pensadas para hacer reír, muchas veces con humor negro o satírico.' },
    { name: 'Ciencia ficción', description: 'Futuros posibles, tecnología, viajes en el tiempo y en el espacio.' },
    { name: 'Terror', description: 'Suspenso, miedo y criaturas que no dejan dormir.' },
    { name: 'Animación', description: 'Películas animadas para todas las edades.' },
    { name: 'Thriller', description: 'Intriga, misterio, estafas y tensión hasta el final.' }
];

// "busqueda" es el título original, que es el que mejor encuentra TMDB.
// La sinopsis se usa solo si TMDB no devuelve una en español.
const peliculas = [
    {
        title: 'El secreto de sus ojos', busqueda: 'El secreto de sus ojos', genre: 'Drama', releaseYear: 2009,
        director: 'Juan José Campanella',
        synopsis: 'Un empleado judicial retirado decide escribir una novela sobre un crimen que investigó veinticinco años atrás y que nunca pudo olvidar, mientras revisa también una historia de amor que quedó pendiente.'
    },
    {
        title: 'El padrino', busqueda: 'The Godfather', genre: 'Drama', releaseYear: 1972,
        director: 'Francis Ford Coppola',
        synopsis: 'El anciano jefe de una familia mafiosa de Nueva York ve cómo su hijo menor, que quería mantenerse lejos de los negocios familiares, termina convirtiéndose en su sucesor.'
    },
    {
        title: 'Argentina, 1985', busqueda: 'Argentina, 1985', genre: 'Drama', releaseYear: 2022,
        director: 'Santiago Mitre',
        synopsis: 'El fiscal Julio Strassera y un equipo de jóvenes abogados preparan contra reloj la acusación en el Juicio a las Juntas militares de la última dictadura argentina.'
    },
    {
        title: 'Relatos salvajes', busqueda: 'Relatos salvajes', genre: 'Comedia', releaseYear: 2014,
        director: 'Damián Szifron',
        synopsis: 'Seis historias independientes en las que personas comunes llegan al límite y estallan frente a la injusticia, la frustración y la violencia de la vida cotidiana.'
    },
    {
        title: 'El ciudadano ilustre', busqueda: 'El ciudadano ilustre', genre: 'Comedia', releaseYear: 2016,
        director: 'Gastón Duprat, Mariano Cohn',
        synopsis: 'Un escritor argentino ganador del Nobel, que vive en Europa hace décadas, acepta volver a su pueblo natal para recibir un homenaje que no sale como esperaba.'
    },
    {
        title: 'Mi obra maestra', busqueda: 'Mi obra maestra', genre: 'Comedia', releaseYear: 2018,
        director: 'Gastón Duprat',
        synopsis: 'Un galerista de Buenos Aires intenta salvar la carrera de un pintor amigo, talentoso pero imposible, con un plan tan disparatado como arriesgado.'
    },
    {
        title: 'Interestelar', busqueda: 'Interstellar', genre: 'Ciencia ficción', releaseYear: 2014,
        director: 'Christopher Nolan',
        synopsis: 'Con la Tierra al borde del colapso, un grupo de astronautas atraviesa un agujero de gusano en busca de un planeta donde la humanidad pueda sobrevivir.'
    },
    {
        title: 'Matrix', busqueda: 'The Matrix', genre: 'Ciencia ficción', releaseYear: 1999,
        director: 'Lana Wachowski, Lilly Wachowski',
        synopsis: 'Un programador descubre que el mundo en el que vive es una simulación creada por máquinas y se une a la resistencia que lucha por liberar a la humanidad.'
    },
    {
        title: 'Volver al futuro', busqueda: 'Back to the Future', genre: 'Ciencia ficción', releaseYear: 1985,
        director: 'Robert Zemeckis',
        synopsis: 'Un adolescente viaja accidentalmente treinta años al pasado en un auto convertido en máquina del tiempo y tiene que asegurarse de que sus padres se enamoren.'
    },
    {
        title: 'El origen', busqueda: 'Inception', genre: 'Ciencia ficción', releaseYear: 2010,
        director: 'Christopher Nolan',
        synopsis: 'Un ladrón especializado en robar secretos desde los sueños recibe un encargo inverso: implantar una idea en la mente de un heredero millonario.'
    },
    {
        title: 'Alien', busqueda: 'Alien', genre: 'Terror', releaseYear: 1979,
        director: 'Ridley Scott',
        synopsis: 'La tripulación de una nave de carga responde a una señal desconocida y sube a bordo, sin saberlo, a una criatura letal.'
    },
    {
        title: 'El conjuro', busqueda: 'The Conjuring', genre: 'Terror', releaseYear: 2013,
        director: 'James Wan',
        synopsis: 'Un matrimonio de investigadores de lo paranormal ayuda a una familia aterrorizada por una presencia oscura en su nueva casa de campo.'
    },
    {
        title: 'Aterrados', busqueda: 'Aterrados', genre: 'Terror', releaseYear: 2017,
        director: 'Demián Rugna',
        synopsis: 'Una serie de hechos inexplicables en un barrio de Buenos Aires reúne a un grupo de investigadores de fenómenos sobrenaturales y a un comisario a punto de jubilarse.'
    },
    {
        title: 'Toy Story', busqueda: 'Toy Story', genre: 'Animación', releaseYear: 1995,
        director: 'John Lasseter',
        synopsis: 'Woody, el juguete favorito de Andy, siente que pierde su lugar cuando llega Buzz Lightyear, un astronauta que no sabe que es un juguete.'
    },
    {
        title: 'Coco', busqueda: 'Coco', genre: 'Animación', releaseYear: 2017,
        director: 'Lee Unkrich',
        synopsis: 'Miguel sueña con ser músico aunque su familia lo prohíbe. En el Día de Muertos termina en la Tierra de los Muertos, donde descubre la verdadera historia de su familia.'
    },
    {
        title: 'El viaje de Chihiro', busqueda: 'Spirited Away', genre: 'Animación', releaseYear: 2001,
        director: 'Hayao Miyazaki',
        synopsis: 'Durante una mudanza, una niña queda atrapada en un mundo de espíritus y tiene que trabajar en una casa de baños para rescatar a sus padres.'
    },
    {
        title: 'Nueve reinas', busqueda: 'Nueve reinas', genre: 'Thriller', releaseYear: 2000,
        director: 'Fabián Bielinsky',
        synopsis: 'Dos estafadores que se conocen por casualidad ven la oportunidad del gran golpe: vender una falsificación de una valiosa plancha de estampillas.'
    },
    {
        title: 'Parásitos', busqueda: 'Parasite', genre: 'Thriller', releaseYear: 2019,
        director: 'Bong Joon-ho',
        synopsis: 'Una familia pobre de Seúl se infiltra de a uno en la casa de una familia millonaria, hasta que un descubrimiento inesperado lo cambia todo.'
    },
    {
        title: 'Pecados capitales', busqueda: 'Se7en', genre: 'Thriller', releaseYear: 1995,
        director: 'David Fincher',
        synopsis: 'Dos detectives persiguen a un asesino serial que elige a sus víctimas según los siete pecados capitales.'
    }
];

// Busca la película en TMDB y devuelve los datos reales que encuentre
async function buscarEnTMDB(pelicula) {
    // Primero buscamos con el año exacto. Si no aparece, probamos un año antes y uno después,
    // porque a veces TMDB registra el año del estreno comercial y no el del festival.
    let resultado = null;
    for (const anio of [pelicula.releaseYear, pelicula.releaseYear + 1, pelicula.releaseYear - 1]) {
        const params = new URLSearchParams({
            api_key: TMDB_API_KEY,
            language: 'es-MX',
            query: pelicula.busqueda,
            primary_release_year: anio
        });
        const busqueda = await fetch(`${TMDB_URL}/search/movie?${params}`);
        if (!busqueda.ok) {
            throw new Error(`TMDB respondió ${busqueda.status}. Revisá TMDB_API_KEY en el .env`);
        }

        const { results } = await busqueda.json();
        if (results && results.length > 0) {
            resultado = results[0];
            break;
        }
    }

    if (!resultado) {
        return null;
    }

    // Detalle con videos y créditos en la misma petición
    const detalleParams = new URLSearchParams({
        api_key: TMDB_API_KEY,
        language: 'es-MX',
        append_to_response: 'videos,credits',
        include_video_language: 'es,en'
    });
    const respuesta = await fetch(`${TMDB_URL}/movie/${resultado.id}?${detalleParams}`);
    if (!respuesta.ok) {
        return null;
    }
    const detalle = await respuesta.json();

    // Preferimos el tráiler en español; si no hay, el original
    const videos = (detalle.videos?.results || []).filter((v) => v.site === 'YouTube');
    const trailer =
        videos.find((v) => v.type === 'Trailer' && v.iso_639_1 === 'es') ||
        videos.find((v) => v.type === 'Trailer') ||
        videos[0];

    const directores = (detalle.credits?.crew || [])
        .filter((persona) => persona.job === 'Director')
        .map((persona) => persona.name);

    // Los 6 actores principales, con su foto si la tienen
    const reparto = (detalle.credits?.cast || []).slice(0, 6).map((actor) => ({
        name: actor.name,
        character: actor.character || '',
        photo: actor.profile_path ? `${TMDB_FOTOS}${actor.profile_path}` : ''
    }));

    return {
        backdrop: detalle.backdrop_path ? `${TMDB_FONDOS}${detalle.backdrop_path}` : '',
        cast: reparto,
        synopsis: detalle.overview ? detalle.overview.slice(0, 1000) : '',
        poster: detalle.poster_path ? `${TMDB_IMAGENES}${detalle.poster_path}` : '',
        trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : '',
        duration: detalle.runtime || null,
        rating: detalle.vote_average ? Math.round(detalle.vote_average * 10) / 10 : 0,
        director: directores.length > 0 ? directores.join(', ') : ''
    };
}

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log(chalk.green('Conectado a la base de datos'));

        // 1. Usuario administrador
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@peliculas.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

        let admin = await User.findOne({ email: adminEmail });
        if (!admin) {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            admin = await User.create({ name: 'Administrador', email: adminEmail, password: hashedPassword, role: 'admin' });
            console.log(chalk.cyan(`Admin creado: ${adminEmail} / ${adminPassword}`));
        } else {
            console.log(chalk.yellow('El admin ya existe, no se modifica'));
        }

        // 2. Géneros (se crean solo los que falten)
        for (const genero of generos) {
            const existe = await Genre.findOne({ name: genero.name });
            if (!existe) {
                await Genre.create(genero);
                console.log(chalk.cyan(`Género creado: ${genero.name}`));
            }
        }

        const listaGeneros = await Genre.find();
        const idPorNombre = {};
        listaGeneros.forEach((g) => { idPorNombre[g.name] = g._id; });

        if (!TMDB_API_KEY) {
            console.log(chalk.yellow('No hay TMDB_API_KEY en el .env: las películas se cargan sin póster ni tráiler'));
        }

        // 3. Películas: se crean o se actualizan por título
        for (const pelicula of peliculas) {
            const datos = {
                title: pelicula.title,
                genre: idPorNombre[pelicula.genre],
                releaseYear: pelicula.releaseYear,
                director: pelicula.director,
                synopsis: pelicula.synopsis,
                active: true
            };

            if (TMDB_API_KEY) {
                try {
                    const tmdb = await buscarEnTMDB(pelicula);
                    if (tmdb) {
                        datos.poster = tmdb.poster;
                        datos.backdrop = tmdb.backdrop;
                        datos.cast = tmdb.cast;
                        datos.trailer = tmdb.trailer;
                        datos.duration = tmdb.duration;
                        datos.rating = tmdb.rating;
                        if (tmdb.synopsis) datos.synopsis = tmdb.synopsis;
                        if (tmdb.director) datos.director = tmdb.director;
                    } else {
                        console.log(chalk.yellow(`No se encontró "${pelicula.title}" en TMDB`));
                    }
                } catch (error) {
                    console.log(chalk.red(`Error consultando TMDB para "${pelicula.title}": ${error.message}`));
                }
            }

            const existente = await Movie.findOne({ title: pelicula.title });
            if (existente) {
                await Movie.findByIdAndUpdate(existente._id, datos, { runValidators: true });
                console.log(chalk.cyan(`Película actualizada: ${pelicula.title}`));
            } else {
                await Movie.create({ ...datos, createdBy: admin._id });
                console.log(chalk.cyan(`Película creada: ${pelicula.title}`));
            }
        }

        console.log(chalk.green('Seed finalizado'));
    } catch (error) {
        console.error(chalk.red('Error en el seed:'), error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seed();
