import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import '@fontsource/young-serif/400.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/800.css';
import '@fontsource/nothing-you-could-do/400.css';
import '@fontsource/shippori-mincho/japanese-700.css';
import '@fontsource/shippori-mincho/latin-700.css';
import '@chomuiro/saisei/dist/blueprint.css';
import { installModalFocus } from './utils/modalFocus.js';
import './saisei-theme.css';
import './index.css';

// Kura is a dark-first brand: lock the Saisei theme to dark.
document.documentElement.dataset.theme = 'dark';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Register the service worker for PWA / offline support.
// (Install-prompt capture lives in usePwaInstall.js — single owner.)
installModalFocus();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // SW registration failed — app still works, just no offline support.
    });
  });
}
