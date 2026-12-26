import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import ChatPage from './chat/pages/ChatPage';

import { ThemeProvider } from '@mui/material/styles';
import { BasePage } from './_shared/pages/BasePage';
import { HomePage } from './home/pages/HomePage';
import FlashcardsPage from './flashcards/pages/FlashcardsPage';
import { theme } from './_shared/theme';
import LoginPage from './auth/pages/LoginPage';
import RegisterPage from './auth/pages/RegisterPage';
import { AlertProvider } from './_shared/store/AlertContext';


/**
 * App component handles routing of application.
 */
function App() {
  return (
    <ThemeProvider theme={theme}>
      <AlertProvider>
        <Routes>
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/" element={<BasePage />}>
            <Route index element={<Navigate to="/home" replace />} />
            <Route path="home" element={<HomePage />} />
            <Route path="flashcards" element={<FlashcardsPage />} />
            <Route path="chat/*" element={<ChatPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </AlertProvider>
    </ThemeProvider>

  );
}

export default App;