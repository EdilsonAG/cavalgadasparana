import { Link } from 'react-router-dom'

export default function Cabecalho() {
  return (
    <header className="cabecalho">
      <Link to="/" className="logo">🐴 Cavalgadas Paraná</Link>
      <nav>
        <Link to="/agenda">Agenda</Link>
        <a href="/#sobre">Sobre</a>
        <a href="/#contato">Contato</a>
      </nav>
    </header>
  )
}
