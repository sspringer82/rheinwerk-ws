import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Ansicht } from './Ansicht.tsx';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Ansicht />
  </StrictMode>,
);
