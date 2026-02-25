import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

const dbType = process.env.DB_TYPE || 'mysql';

const commonConfig = {
    type: dbType as any,
    database: process.env.DB_DATABASE || 'event_management',
    entities: ['src/database/entities/**/*.entity{.ts,.js}'],
    migrations: ['src/database/migrations/**/*{.ts,.js}'],
    synchronize: process.env.NODE_ENV === 'development',
    logging: process.env.NODE_ENV === 'development',
};

export const AppDataSource = new DataSource(
    dbType === 'mysql'
        ? {
            ...commonConfig,
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '3306', 10),
            username: process.env.DB_USERNAME || 'root',
            password: process.env.DB_PASSWORD || 'root',
        }
        : commonConfig,
);
