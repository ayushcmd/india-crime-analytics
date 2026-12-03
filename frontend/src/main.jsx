import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import {registerOffline} from './data/registerOffline.js'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

registerOffline()
