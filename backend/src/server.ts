import 'dotenv/config';
import app from './app';
import { sequelize } from './config/db';

const port = Number(process.env.PORT) || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('DB connected');
    app.listen(port, () => {
      console.log('Server is running on port', port);
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

start();
