import 'dotenv/config';
import app from './app';
import { sequelize } from './config/db';
import { DEMO_MAIL } from './common/mailer';
import { startKeepAlive } from './common/keep-alive';

const port = Number(process.env.PORT) || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('DB connected');
    if (DEMO_MAIL) {
      console.warn('Mail demo mode is on: no emails are sent and codes are returned in API responses. Set MAIL_DEMO=false to send real emails.');
    }
    const server = app.listen(port, () => {
      console.log('Server is running on port', port);
      startKeepAlive();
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
