import { autoBackup } from './utils/backup'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

autoBackup()
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
