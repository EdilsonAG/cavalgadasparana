import { useEffect, useState } from 'react'
import CabecalhoPagina from '../components/CabecalhoPagina'
import CartaoEvento from '../components/CartaoEvento'
import Seo from '../components/Seo'
import { listarEventos } from '../services/api'
import type { Evento } from '../types'

const foto = 'https://images.unsplash.com/photo-1534773728080-33d31da27ae5?w=1600'

export default function Agenda() {
  const [eventos, setEventos] = useState<Evento[]>([])
  const [erro, setErro] = useState('')
  const [cidade, setCidade] = useState('')

  useEffect(() => {
    listarEventos()
      // A API vem na ordem do carrossel da home; a agenda é sempre por data.
      .then((lista) => setEventos([...lista].sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario))))
      .catch((e: Error) => setErro(e.message))
  }, [])

  const cidades = [...new Set(eventos.map((e) => e.cidade))]
  const eventosFiltrados = cidade ? eventos.filter((e) => e.cidade === cidade) : eventos

  // A lista está ordenada por data, então os meses saem em ordem.
  const meses: { titulo: string; eventos: Evento[] }[] = []
  for (const evento of eventosFiltrados) {
    const data = new Date(evento.data + 'T00:00:00')
    const titulo = `${data.toLocaleDateString('pt-BR', { month: 'long' })} ${data.getFullYear()}`
    const mes = meses.find((m) => m.titulo === titulo)
    if (mes) mes.eventos.push(evento)
    else meses.push({ titulo, eventos: [evento] })
  }

  return (
    <>
      <Seo
        titulo="Agenda de Cavalgadas no Paraná: datas, cidades e preços | Cavalgadas Paraná"
        descricao="Agenda de cavalgadas no Paraná atualizada: confira as próximas datas, cidades, horários e preços e reserve sua vaga."
        caminho="/agenda"
      />
      <CabecalhoPagina foto={foto} titulo="Agenda de cavalgadas no Paraná" subtitulo="Próximas saídas, datas e cidades" />

      <div className="conteudo conteudo-pagina fim-pagina">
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

        {meses.map((mes) => (
          <section key={mes.titulo} className="mes aparecer">
            <h2 className="mes-titulo">{mes.titulo}</h2>
            <div className="grade">
              {mes.eventos.map((evento) => (
                <CartaoEvento key={evento.id} evento={evento} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
