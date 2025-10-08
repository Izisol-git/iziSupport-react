import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from '@/context/ThemeContext.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { ChatProvider } from "@/context/chatContext.tsx"
import './chartConfig';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <ChatProvider>
        <App />
        </ChatProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
