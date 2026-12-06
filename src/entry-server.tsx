import { renderToString } from 'react-dom/server';
import { MotionConfig } from 'framer-motion';
import App from './App';

export function render(): string {
  return renderToString(
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>,
  );
}
