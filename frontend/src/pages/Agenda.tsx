import { useEffect, useState } from 'react'
import CartaoEvento from '../components/CartaoEvento'
import { listarEventos } from '../services/api'
import type { Evento } from '../types'

export default function Agenda() {
  const [eventos, setEventos] = useState<Evento[]>([])
  const [erro, setErro] = useState('')
  const [cidade, setCidade] = useState('')

  useEffect(() => {
    listarEventos()
      .then(setEventos)
      .catch((e: Error) => setErro(e.message))
  }, [])

  const cidades = [...new Set(eventos.map((e) => e.cidade))]
  const eventosFiltrados = cidade ? eventos.filter((e) => e.cidade === cidade) : eventos

  return (
    <div className="conteudo">
      <div className="pagina-titulo">
        <h1>Agenda</h1>
      </div>

      <div className="filtros">
        <button className={cidade === '' ? 'filtro ativo' : 'filtro'} onClick={() => setCidade('')}>
          Todas
        </button>
        {cidades.map((nome) => (
          <button key={nome} className={cidade === nome ? 'filtro ativo' : 'filtro'} onClick={() => setCidade(nome)}>
            {nome}
          </button>
        ))}
      </div>

      {erro && <p className="erro">{erro}</p>}
      {!erro && eventosFiltrados.length === 0 && <p className="aviso">Nenhuma cavalgada marcada por enquanto.</p>}
      <div className="grade aparecer">
        {eventosFiltrados.map((evento) => (
          <CartaoEvento key={evento.id} evento={evento} />
        ))}
      </div>
    </div>
  )
}
