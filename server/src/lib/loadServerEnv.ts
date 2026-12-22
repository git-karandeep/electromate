import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const envFilePaths = [
  path.resolve(serverDirectory, '.env.local'),
  path.resolve(serverDirectory, '.env'),
  path.resolve(serverDirectory, '../.env.local'),
  path.resolve(serverDirectory, '../.env'),
];

export const loadServerEnv = (): void => {
  for (const envFilePath of envFilePaths) {
    if (existsSync(envFilePath)) loadEnvFile(envFilePath);
  }
};
