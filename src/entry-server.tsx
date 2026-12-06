import { renderToString } from 'react-dom/server';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { projects } from './data/projects';

export { projects };

export const projectSlugs = projects.map((project) => project.slug);

export function render(pathname = '/'): string {
  return renderToString(
    <MotionConfig reducedMotion="user">
      <App initialPath={pathname} />
    </MotionConfig>,
  );
}
