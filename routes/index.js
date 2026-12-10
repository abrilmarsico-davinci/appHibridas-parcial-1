import authRouter from './authRouter.js';
import userRouter from './userRouter.js';
import genreRouter from './genreRouter.js';
import movieRouter from './movieRouter.js';

export default function routerAPI(app) {
    app.use('/api/auth', authRouter);
    app.use('/api/users', userRouter);
    app.use('/api/genres', genreRouter);
    app.use('/api/movies', movieRouter);
}
