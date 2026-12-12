import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { watchInstall } from './lib/install';
import { ErrorBoundary } from './components/Problem';
import './styles.css';

watchInstall();
registerSW({ immediate: true });
createRoot(document.getElementById('root')!).render(<ErrorBoundary><App /></ErrorBoundary>);
