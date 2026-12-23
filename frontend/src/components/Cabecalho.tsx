import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function Cabecalho() {
  const [menuAberto, setMenuAberto] = useState(false)
  const [rolou, setRolou] = useState(false)

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 40)
    aoRolar()
    window.addEventListener('scroll', aoRolar)
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  // Toda página começa com uma foto grande, então o cabeçalho nasce transparente.
  const comFundo = rolou || menuAberto

  return (
    <header className={comFundo ? 'cabecalho com-fundo' : 'cabecalho'}>
      <div className="conteudo cabecalho-linha">
        <Link to="/" className="logo">Cavalgadas Paraná</Link>

        <button className="menu-botao" onClick={() => setMenuAberto(!menuAberto)} aria-label="Abrir menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {menuAberto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <nav className={menuAberto ? 'menu aberto' : 'menu'} onClick={() => setMenuAberto(false)}>
          <Link to="/agenda">Agenda</Link>
          <a href="/#sobre">Sobre</a>
          <a href="/#contato">Contato</a>
          <Link to="/agenda" className="botao botao-branco">Ver agenda</Link>
        </nav>
      </div>
    </header>
  )
}
