import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CabecalhoPagina from '../components/CabecalhoPagina'
import CartaoEvento from '../components/CartaoEvento'
import PopupPedido from '../components/PopupPedido'
import Seo from '../components/Seo'
import { SITE_URL } from '../config'
import { buscarEvento, listarEventos } from '../services/api'
import type { Evento as EventoTipo } from '../types'

export default function Evento() {
  const { id } = useParams()
  const [evento, setEvento] = useState<EventoTipo | null>(null)
  const [outros, setOutros] = useState<EventoTipo[]>([])
  const [erro, setErro] = useState('')
  const [atual, setAtual] = useState(0)
  const [pedidoAberto, setPedidoAberto] = useState(false)
  const ultimaTroca = useRef(Date.now())
  const pausadoAte = useRef(0)
  const mouseEmCima = useRef(false)

  // Fotos do carrossel: a capa vem primeiro, depois as da galeria.
  const slides = evento ? [evento.imagemUrl, ...(evento.fotos ?? [])].filter((f): f is string => !!f) : []
  const totalFotos = slides.length

  // Passa sozinho a cada 3s, exceto com o mouse em cima ou até 10s depois de uma interação.
  useEffect(() => {
    if (totalFotos < 2) return
    const relogio = setInterval(() => {
      const agora = Date.now()
      if (mouseEmCima.current || agora < pausadoAte.current || agora - ultimaTroca.current < 3000) return
      ultimaTroca.current = agora
      setAtual((a) => (a + 1) % totalFotos)
    }, 500)
    return () => clearInterval(relogio)
  }, [totalFotos])

  // Ao fechar, recarrega o evento: as quantidades restantes dos adicionais podem ter mudado.
  const fecharPedido = useCallback(() => {
    setPedidoAberto(false)
    if (id) buscarEvento(id).then(setEvento).catch(() => {})
  }, [id])

  function irPara(indice: number) {
    ultimaTroca.current = Date.now()
    pausadoAte.current = Date.now() + 10000
    setAtual((indice + totalFotos) % totalFotos)
  }

  useEffect(() => {
    setAtual(0)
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
  const gratis = evento.preco === 0
  const preco = gratis ? 'Entrada grátis' : evento.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const adicionais = evento.adicionais ?? []

  const resumo = `${evento.titulo}: cavalgada em ${evento.cidade}, Paraná, dia ${data} às ${horario}. ${evento.descricao}`
  const dadosEstruturados = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: evento.titulo,
    description: evento.descricao,
    startDate: `${evento.data}T${evento.horario.slice(0, 5)}:00-03:00`,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: evento.local,
      address: { '@type': 'PostalAddress', addressLocality: evento.cidade, addressRegion: 'PR', addressCountry: 'BR' },
    },
    image: evento.imagemUrl ? [evento.imagemUrl] : undefined,
    organizer: { '@type': 'Organization', name: 'Cavalgadas Paraná', url: SITE_URL },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/agenda/${evento.id}`,
      price: evento.preco,
      priceCurrency: 'BRL',
      availability: evento.status === 'ABERTO' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
    },
  }

  return (
    <>
      <Seo
        titulo={`${evento.titulo} - Cavalgada em ${evento.cidade}, PR | Cavalgadas Paraná`}
        descricao={resumo.length > 155 ? resumo.slice(0, 152) + '...' : resumo}
        caminho={`/agenda/${evento.id}`}
        imagem={evento.imagemUrl ?? undefined}
        jsonLd={dadosEstruturados}
      />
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
            {slides.length > 0 && (
              <div
                className="evento-fotos"
                onMouseEnter={() => { mouseEmCima.current = true }}
                onMouseLeave={() => { mouseEmCima.current = false; pausadoAte.current = Date.now() + 10000 }}
                onClick={() => { pausadoAte.current = Date.now() + 10000 }}
              >
                {slides.map((foto, i) => (
                  <img
                    key={foto + i}
                    className={i === atual ? 'evento-fotos-img ativa' : 'evento-fotos-img'}
                    src={foto}
                    alt={`${evento.titulo} - foto ${i + 1}`}
                  />
                ))}
                {slides.length > 1 && (
                  <>
                    <button type="button" className="evento-fotos-seta evento-fotos-anterior" aria-label="Foto anterior" onClick={() => irPara(atual - 1)}>‹</button>
                    <button type="button" className="evento-fotos-seta evento-fotos-proxima" aria-label="Próxima foto" onClick={() => irPara(atual + 1)}>›</button>
                    <div className="evento-fotos-pontos">
                      {slides.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-label={`Ver foto ${i + 1}`}
                          className={i === atual ? 'ativo' : ''}
                          onClick={() => irPara(i)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
            <p>{evento.descricao}</p>
          </div>

          <aside className="evento-card">
            <dl>
              <div><dt>Data</dt><dd>{data}</dd></div>
              <div><dt>Horário</dt><dd>{horario}</dd></div>
              <div><dt>Local</dt><dd>{evento.local}, {evento.cidade}</dd></div>
              <div><dt>Preço</dt><dd className={gratis ? 'texto-gratis' : ''}>{preco}</dd></div>
              <div><dt>Vagas</dt><dd>{evento.vagas}</dd></div>
            </dl>
            {adicionais.length > 0 && (
              <div className="evento-adicionais">
                <h3>Adicionais</h3>
                <ul>
                  {adicionais.map((a) => (
                    <li key={a.id}>
                      <span>{a.nome}{a.descricao && <small>{a.descricao}</small>}</span>
                      <strong>{a.restantes === 0 ? 'Esgotado' : a.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="compra">
              <p className={gratis ? 'compra-preco texto-gratis' : 'compra-preco'}>{preco}</p>
              {evento.status === 'ABERTO' ? (
                <button type="button" className="botao botao-laranja" onClick={() => setPedidoAberto(true)}>Quero participar</button>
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

      {pedidoAberto && <PopupPedido evento={evento} aoFechar={fecharPedido} />}
    </>
  )
}
