import mongoose from 'mongoose';
import chalk from 'chalk';

export const connectDB = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI;
        await mongoose.connect(MONGODB_URI);
        console.log(chalk.green('Base de datos conectada exitosamente'));
    } catch (error) {
        console.error(chalk.red('Error al conectar la base de datos:'), error.message);
        process.exit(1);
    }
};
