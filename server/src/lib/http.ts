import type { IncomingMessage, ServerResponse } from 'node:http';

export type ApiHandler = (request: IncomingMessage, response: ServerResponse) => Promise<void>;

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly payload: Record<string, unknown>,
  ) {
    super(`HTTP ${status}`);
  }
}

export const sendJson = (response: ServerResponse, status: number, body: unknown): void => {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(body));
};

export const readJsonBody = async (request: IncomingMessage): Promise<unknown> => {
  const contentType = request.headers['content-type'] || '';
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    throw new HttpError(400, {
      error: 'validation_error',
      fields: { body: 'Content-Type must be application/json' },
    });
  }

  const contentLength = Number(request.headers['content-length'] || 0);
  if (contentLength > 20 * 1024) {
    throw new HttpError(413, { error: 'payload_too_large' });
  }

  if ('body' in request) {
    const body = request.body;
    if (body === undefined) {
      throw new HttpError(400, {
        error: 'validation_error',
        fields: { body: 'Malformed JSON' },
      });
    }
    const serializedBody = JSON.stringify(body);
    if (serializedBody === undefined) {
      throw new HttpError(400, {
        error: 'validation_error',
        fields: { body: 'Malformed JSON' },
      });
    }
    if (Buffer.byteLength(serializedBody) > 20 * 1024) {
      throw new HttpError(413, { error: 'payload_too_large' });
    }
    return body;
  }

  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.byteLength;
    if (size > 20 * 1024) {
      throw new HttpError(413, { error: 'payload_too_large' });
    }
    chunks.push(buffer);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
  } catch {
    throw new HttpError(400, {
      error: 'validation_error',
      fields: { body: 'Malformed JSON' },
    });
  }
};

export const getHeader = (request: IncomingMessage, name: string): string => {
  const value = request.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
};
