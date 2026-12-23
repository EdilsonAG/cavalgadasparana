import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Cabecalho from './components/Cabecalho'
import Rodape from './components/Rodape'
import BotaoWhatsapp from './components/BotaoWhatsapp'
import Home from './pages/Home'
import Agenda from './pages/Agenda'
import Evento from './pages/Evento'

export default function App() {
  const { pathname } = useLocation()

  // Um único observer: quando um elemento ".aparecer" entra na tela, ganha a classe "visivel".
  // O MutationObserver pega os elementos que aparecem depois (páginas que carregam dados).
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return
          entrada.target.classList.add('visivel')
          observador.unobserve(entrada.target)
        })
      },
      { threshold: 0.1 },
    )
    const observarNovos = () =>
      document.querySelectorAll('.aparecer:not(.visivel)').forEach((el) => observador.observe(el))

    observarNovos()
    const mutacoes = new MutationObserver(observarNovos)
    mutacoes.observe(document.body, { childList: true, subtree: true })

    return () => {
      observador.disconnect()
      mutacoes.disconnect()
    }
  }, [])

  // O router não volta ao topo sozinho ao trocar de página.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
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
    </>
  )
}
