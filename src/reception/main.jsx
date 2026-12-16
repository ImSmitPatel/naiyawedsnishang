import { createRoot } from 'react-dom/client'
import '@fontsource/rasa/400.css'
import '@fontsource/rasa/600.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/montecarlo/400.css'
import '../index.css'
import './reception.css'
import ReceptionPage from './ReceptionPage.jsx'

createRoot(document.getElementById('root')).render(<ReceptionPage />)
