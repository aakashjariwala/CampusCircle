import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { CircleContextProvider } from './context/CircleContext';
import { AuthContextProvider } from './context/AuthContext';
import { ThemeModeProvider } from './context/ThemeModeContext';
import CssBaseline from '@mui/material/CssBaseline';
import 'mapbox-gl/dist/mapbox-gl.css'

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeModeProvider>
      <CssBaseline />
      <AuthContextProvider>
        <CircleContextProvider>
          <App />
        </CircleContextProvider>
      </AuthContextProvider>
    </ThemeModeProvider>
  </React.StrictMode>
);
