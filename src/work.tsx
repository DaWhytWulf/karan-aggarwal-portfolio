import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {WorkPage} from './components/WorkPage';
import './index.css';

document.documentElement.classList.add('js');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WorkPage />
  </StrictMode>,
);
