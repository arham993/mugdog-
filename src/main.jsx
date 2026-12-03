import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { CartProvider } from './cart.jsx'
import { StoreProvider } from './store-context.jsx'
import './theme.css'
createRoot(document.getElementById('root')).render(<HashRouter><StoreProvider><CartProvider><App /></CartProvider></StoreProvider></HashRouter>)
