import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { MotionConfig } from 'framer-motion';
import App from './App';

export function render(): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: string[] = [];
    const stream = new PassThrough();

    stream.setEncoding('utf8');
    stream.on('data', (chunk: string) => chunks.push(chunk));
    stream.on('end', () => resolve(chunks.join('')));
    stream.on('error', reject);

    const { pipe } = renderToPipeableStream(
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>,
      {
        onAllReady() {
          pipe(stream);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          console.error('SSR render error:', error);
        },
      },
    );
  });
}
