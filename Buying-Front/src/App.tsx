import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, LanguageProvider, AuthProvider } from './context';
import { AppRoutes } from './routes';
import { IosToastContainer } from './components/IosToastContainer';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <AppRoutes />
            <IosToastContainer />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
