import 'dotenv/config';
import app from './app';
import { sequelize } from './config/db';

const port = Number(process.env.PORT) || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('DB connected');
    const server = app.listen(port, () => {
      console.log('Server is running on port', port);
    });
    server.on('error', (error) => {
      console.error(error);
      process.exit(1);
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  console.error(reason);
});

start();
