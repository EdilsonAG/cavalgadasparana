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

  if (erro) {
    return (
      <div className="conteudo secao">
        <p className="erro">{erro}</p>
        <Link to="/agenda" className="voltar">Voltar à agenda</Link>
      </div>
    )
  }
  if (!evento) return <div className="conteudo secao"><p className="aviso">Carregando...</p></div>

  const data = new Date(evento.data + 'T00:00:00').toLocaleDateString('pt-BR')
  const preco = evento.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const mensagem = `Olá! Quero participar da cavalgada ${evento.titulo} do dia ${data}.`
  const link = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`

  return (
    <div className="conteudo">
      <Link to="/agenda" className="voltar">← Agenda</Link>
      <img src={evento.imagemUrl ?? ''} alt={evento.titulo} className="evento-foto" />

      <div className="evento-colunas aparecer">
        <div className="evento-texto">
          <h1>{evento.titulo}</h1>
          <p>{evento.descricao}</p>
        </div>

        <aside className="evento-card">
          <span className={evento.status === 'ABERTO' ? 'selo selo-aberto' : 'selo'}>{evento.status}</span>
          <dl>
            <div><dt>Data</dt><dd>{data}</dd></div>
            <div><dt>Horário</dt><dd>{evento.horario.slice(0, 5)}</dd></div>
            <div><dt>Local</dt><dd>{evento.local}, {evento.cidade}</dd></div>
            <div><dt>Preço</dt><dd>{preco}</dd></div>
            <div><dt>Vagas</dt><dd>{evento.vagas}</dd></div>
          </dl>
          {evento.status === 'ABERTO' ? (
            <a href={link} className="botao botao-laranja" target="_blank" rel="noreferrer">Quero participar</a>
          ) : (
            <button className="botao" disabled>Quero participar</button>
          )}
        </aside>
      </div>
    </div>
  )
}
