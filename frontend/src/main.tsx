import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Cabecalho from './components/Cabecalho'
import Rodape from './components/Rodape'
import BotaoWhatsapp from './components/BotaoWhatsapp'
import Home from './pages/Home'
import Agenda from './pages/Agenda'
import Evento from './pages/Evento'
import './estilos.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Cabecalho />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/agenda/:id" element={<Evento />} />
        </Routes>
      </main>
      <Rodape />
      <BotaoWhatsapp />
    </BrowserRouter>
  </StrictMode>,
)
