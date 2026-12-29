// Used only while building: gives the HTML of a page, see scripts/prerender.mjs.
import { renderToString } from 'react-dom/server';
import App from './App';
export { find, KEYS, meta, path, SITE, SUPPORT } from './routes';
export { byId, LEVELS } from './docs';
export const render = () => renderToString(<App />);
