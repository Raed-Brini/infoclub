import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import { createRoot } from 'react-dom/client';
import App from './App';
import { linkLang } from './emailLink';
import { begin } from './routes';
import { watchScrollbar } from './scrollbar';
import { bobInTab } from './tabBob';
begin(linkLang);
// The page arrives with its text already in it: keep the lesson, so that it is not loaded again.
const text = document.querySelector<HTMLElement>('[data-lesson]');
if (text) Object.assign(globalThis, { lessonInPage: { name: text.dataset.lesson, html: text.innerHTML } });
createRoot(document.getElementById('root')!).render(<App />);
watchScrollbar();
bobInTab();
