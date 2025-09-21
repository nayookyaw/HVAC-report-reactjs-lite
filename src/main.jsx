import React from 'react'
import { AuthProvider } from './components/AuthContext'
import { createRoot } from 'react-dom/client'
import App from './App'
createRoot(document.getElementById('root')).render(<AuthProvider><App /></AuthProvider>)
