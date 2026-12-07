import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { LibraryApp } from './library/LibraryApp.tsx';
import './library/library.css';
import './styles.css';

const showLibrary = new URLSearchParams(window.location.search).get('view') === 'library';

createRoot(document.getElementById('root')!).render(
  <StrictMode>{showLibrary ? <LibraryApp /> : <App />}</StrictMode>,
);
