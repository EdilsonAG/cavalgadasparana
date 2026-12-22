import { useEffect, useState } from 'react'
import CartaoEvento from '../components/CartaoEvento'
import { listarEventos } from '../services/api'
import type { Evento } from '../types'

export default function Agenda() {
  const [eventos, setEventos] = useState<Evento[]>([])
  const [erro, setErro] = useState('')

  useEffect(() => {
    listarEventos()
      .then(setEventos)
      .catch((e: Error) => setErro(e.message))
  }, [])

  return (
    <section className="secao">
      <h2>Agenda</h2>
      {erro && <p className="erro">{erro}</p>}
      {!erro && eventos.length === 0 && <p>Nenhuma cavalgada marcada por enquanto.</p>}
      <div className="grade">
        {eventos.map((evento) => (
          <CartaoEvento key={evento.id} evento={evento} />
        ))}
      </div>
    </section>
  )
}
