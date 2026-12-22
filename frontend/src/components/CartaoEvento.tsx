import { Link } from 'react-router-dom'
import type { Evento } from '../types'

export default function CartaoEvento({ evento }: { evento: Evento }) {
  const data = new Date(evento.data + 'T00:00:00').toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
  const preco = evento.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <Link to={`/agenda/${evento.id}`} className="cartao">
      <img src={evento.imagemUrl ?? ''} alt={evento.titulo} loading="lazy" />
      <div className="cartao-corpo">
        <span className={`selo selo-${evento.status.toLowerCase()}`}>{evento.status}</span>
        <h3>{evento.titulo}</h3>
        <p>📅 {data}</p>
        <p>📍 {evento.cidade}</p>
        <p className="preco">{preco}</p>
      </div>
    </Link>
  )
}
