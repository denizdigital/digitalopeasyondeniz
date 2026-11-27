import React from 'react';
import ReactDOM from 'react-dom/client';
import '../brand/palette.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-ext-500.css';
import { AdminApp } from './AdminApp';
import './admin.css';

ReactDOM.createRoot(document.getElementById('admin')!).render(<React.StrictMode><AdminApp/></React.StrictMode>);
