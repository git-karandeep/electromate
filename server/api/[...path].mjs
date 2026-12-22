import { loadServerEnv } from '../dist/lib/loadServerEnv.js';
import { createApp } from '../dist/app.js';

loadServerEnv();

export default createApp().app;
