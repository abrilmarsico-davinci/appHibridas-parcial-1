import express from 'express';
import dotenv from 'dotenv';
import chalk from 'chalk';
import cors from 'cors';
import { connectDB } from './config/db.js';
import routerAPI from './routes/index.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.urlencoded());
app.use(express.json());
app.use(express.static('public'));

const port = process.env.PORT || 3000;
connectDB();

routerAPI(app);

app.use((req, res) => {
    res.status(404).json({
        message: 'Ruta no encontrada'
    });
});

app.listen(port, () => {
    console.log(chalk.green(`Servidor Web en el Puerto ${port}`));
});
