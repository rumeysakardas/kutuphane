import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { OturumProvider } from './context/OturumProvider';
import '@fontsource-variable/figtree';
import '@fontsource-variable/literata';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <OturumProvider>
        <App />
      </OturumProvider>
    </BrowserRouter>
  </StrictMode>,
);
