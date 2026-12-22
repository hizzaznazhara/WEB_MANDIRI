import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import TasksApp from './TasksApp.jsx'

createRoot(document.getElementById('root')).render(<StrictMode><TasksApp /></StrictMode>)
