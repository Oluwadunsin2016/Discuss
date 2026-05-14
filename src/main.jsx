  import { StrictMode } from 'react'
  import { createRoot } from 'react-dom/client'
  import './index.css'
  import App from '@/app/App.jsx'
  import { BrowserRouter } from "react-router-dom";
  import TimeAgo from 'javascript-time-ago';
  import en from 'javascript-time-ago/locale/en.json';
  import ru from 'javascript-time-ago/locale/ru.json';
  import {QueryClient, QueryClientProvider} from '@tanstack/react-query'

  TimeAgo.addDefaultLocale(en)
  TimeAgo.addLocale(ru)
  const queryClient = new QueryClient()
  import { io } from 'socket.io-client';
  import { AuthProvider } from '@/context/AuthContext.jsx';
import { HeroUIProvider } from '@heroui/react';
import { SOCKET_URL } from '@/config/env.js';

  const socket = io(SOCKET_URL);
  export default socket;


  createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
        <HeroUIProvider>
        <QueryClientProvider client={queryClient} >
          <AuthProvider >
        <App />
          </AuthProvider>
        </QueryClientProvider>        
        </HeroUIProvider>
      </BrowserRouter>
    </StrictMode>,
  )
