import 'dotenv/config';
import { Sequelize } from 'sequelize';

const dbURL = process.env.DATABASE_URL;

if (!dbURL) {
  throw new Error('DATABASE_URL is empty');
}
export const sequelize = new Sequelize(dbURL, {
  dialect: 'postgres',
  logging: false
});
