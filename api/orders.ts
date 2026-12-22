import { createApp } from '../server/src/app.js';
import { loadServerEnv } from '../server/src/lib/loadServerEnv.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

loadServerEnv();
const { handlers } = createApp();

export default handlers.orders;
