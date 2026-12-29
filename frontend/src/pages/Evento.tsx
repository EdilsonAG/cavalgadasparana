import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CabecalhoPagina from '../components/CabecalhoPagina'
import CartaoEvento from '../components/CartaoEvento'
import { buscarEvento, listarEventos, useSite } from '../services/api'
import type { Evento as EventoTipo } from '../types'

export default function Evento() {
  const { id } = useParams()
  const site = useSite()
  const [evento, setEvento] = useState<EventoTipo | null>(null)
  const [outros, setOutros] = useState<EventoTipo[]>([])
  const [erro, setErro] = useState('')

  useEffect(() => {
    buscarEvento(id!)
      .then(setEvento)
      .catch((e: Error) => setErro(e.message))
    listarEventos()
      .then((lista) => setOutros(lista.filter((e) => String(e.id) !== id)))
      .catch(() => setOutros([]))
  }, [id])

  if (erro) {
    return (
      <>
        <CabecalhoPagina foto="" titulo={erro} />
        <div className="conteudo conteudo-pagina fim-pagina">
          <Link to="/agenda" className="voltar">Voltar à agenda</Link>
        </div>
      </>
    )
  }
  if (!evento) return <CabecalhoPagina foto="" titulo="Carregando..." />

  const dataEvento = new Date(evento.data + 'T00:00:00')
  const data = dataEvento.toLocaleDateString('pt-BR')
  const dataLonga = dataEvento.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
  const horario = evento.horario.slice(0, 5)
  const preco = evento.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const mensagem = `Olá! Quero participar da cavalgada ${evento.titulo} do dia ${data}.`
  const link = `https://wa.me/${site?.whatsapp ?? ''}?text=${encodeURIComponent(mensagem)}`

  return (
    <>
      <CabecalhoPagina foto={evento.imagemUrl ?? ''} titulo={evento.titulo} subtitulo={`${evento.cidade} · ${dataLonga}`} />

      <div className="conteudo">
        <div className="chips chips-evento">
          <span className="chip">{data}</span>
          <span className="chip">{horario}</span>
          <span className="chip">{evento.cidade}</span>
          <span className="chip">{evento.vagas} vagas</span>
          <span className={evento.status === 'ABERTO' ? 'selo selo-aberto' : 'selo'}>{evento.status}</span>
        </div>

        <div className="evento-colunas">
          <div className="evento-texto aparecer">
            <p>{evento.descricao}</p>
          </div>

          <aside className="evento-card">
            <dl>
              <div><dt>Data</dt><dd>{data}</dd></div>
              <div><dt>Horário</dt><dd>{horario}</dd></div>
              <div><dt>Local</dt><dd>{evento.local}, {evento.cidade}</dd></div>
              <div><dt>Preço</dt><dd>{preco}</dd></div>
              <div><dt>Vagas</dt><dd>{evento.vagas}</dd></div>
            </dl>
            <div className="compra">
              <p className="compra-preco">{preco}</p>
              {evento.status === 'ABERTO' && site ? (
                <a href={link} className="botao botao-laranja" target="_blank" rel="noreferrer">Quero participar</a>
              ) : (
                <button className="botao" disabled>Quero participar</button>
              )}
            </div>
          </aside>
        </div>
      </div>

      <div className="fim-pagina fim-evento">
        {outros.length > 0 && (
          <section className="conteudo secao aparecer">
            <div className="secao-titulo">
              <h2>Outras cavalgadas</h2>
            </div>
            <div className="grade carrossel">
              {outros.map((outro) => (
                <CartaoEvento key={outro.id} evento={outro} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
