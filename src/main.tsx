import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import { createRoot } from 'react-dom/client';
import App from './App';
import { watchScrollbar } from './scrollbar';
createRoot(document.getElementById('root')!).render(<App />);
watchScrollbar();
