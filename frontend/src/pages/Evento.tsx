import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { buscarEvento } from '../services/api'
import { WHATSAPP_NUMERO } from '../config'
import type { Evento as EventoTipo } from '../types'

export default function Evento() {
  const { id } = useParams()
  const [evento, setEvento] = useState<EventoTipo | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    buscarEvento(id!)
      .then(setEvento)
      .catch((e: Error) => setErro(e.message))
  }, [id])

  if (erro) return <section className="secao"><p className="erro">{erro}</p><Link to="/agenda">Voltar à agenda</Link></section>
  if (!evento) return <section className="secao"><p>Carregando...</p></section>

  const data = new Date(evento.data + 'T00:00:00').toLocaleDateString('pt-BR')
  const preco = evento.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const mensagem = `Olá! Quero participar da cavalgada ${evento.titulo} do dia ${data}.`
  const link = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`

  return (
    <section className="secao evento">
      <Link to="/agenda">← Voltar à agenda</Link>
      <img src={evento.imagemUrl ?? ''} alt={evento.titulo} />
      <span className={`selo selo-${evento.status.toLowerCase()}`}>{evento.status}</span>
      <h2>{evento.titulo}</h2>
      <p>{evento.descricao}</p>
      <ul className="detalhes">
        <li>📅 {data} às {evento.horario.slice(0, 5)}</li>
        <li>📍 {evento.local}, {evento.cidade}</li>
        <li>💰 {preco}</li>
        <li>🎟️ {evento.vagas} vagas</li>
      </ul>
      {evento.status === 'ABERTO' ? (
        <a href={link} className="botao" target="_blank" rel="noreferrer">Quero participar</a>
      ) : (
        <p className="erro">Inscrições indisponíveis ({evento.status.toLowerCase()}).</p>
      )}
    </section>
  )
}
