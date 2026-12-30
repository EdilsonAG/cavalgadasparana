import { Link } from 'react-router-dom'
import type { Evento } from '../types'

export default function CartaoEvento({ evento }: { evento: Evento }) {
  const dataEvento = new Date(evento.data + 'T00:00:00')
  const dia = dataEvento.getDate()
  const mes = dataEvento.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
  const gratis = evento.preco === 0
  const preco = gratis ? 'Entrada grátis' : evento.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <Link to={`/agenda/${evento.id}`} className="cartao">
      <div className="cartao-foto">
        {evento.imagemUrl && (
          <img
            src={evento.imagemUrl}
            alt={evento.titulo}
            loading="lazy"
            onError={(e) => { e.currentTarget.style.display = 'none' }} // link quebrado: fica só o fundo
          />
        )}
        <div className="cartao-data">
          <strong>{dia}</strong>
          <span>{mes}</span>
        </div>
        {evento.status !== 'ABERTO' && <span className="selo">{evento.status}</span>}
      </div>
      <h3>{evento.titulo}</h3>
      <div className="chips">
        <span className="chip">{evento.cidade}</span>
        <span className="chip">{evento.horario.slice(0, 5)}</span>
        <span className={gratis ? 'chip chip-gratis' : 'chip'}>{preco}</span>
      </div>
    </Link>
  )
}
