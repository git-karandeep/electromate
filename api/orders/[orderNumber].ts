import { createApp } from '../../server/src/app.js';
import { loadServerEnv } from '../../server/src/lib/loadServerEnv.js';

loadServerEnv();
const { handlers } = createApp();

export default handlers.order;
