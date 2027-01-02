import { useEffect, useRef, useState, type FormEvent } from 'react'
import { chamarApi, enviarFoto } from '../autenticacao'
import type { Adicional, Evento, EventoDados, StatusEvento } from '../tipos'

const vazio: EventoDados = {
  titulo: '', descricao: '', data: '', horario: '07:00', local: '', cidade: '',
  preco: 0, vagas: 20, imagemUrl: '', status: 'ABERTO', fotos: [], adicionais: [], descricaoIngresso: '',
}

const nomeStatus: Record<StatusEvento, string> = { ABERTO: 'Aberto', ESGOTADO: 'Esgotado', ENCERRADO: 'Encerrado' }

const dinheiro = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function partesDaData(data: string) {
  const d = new Date(data + 'T00:00:00')
  return {
    dia: d.getDate(),
    mes: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
    ano: d.getFullYear(),
  }
}

type Props = { aoMudar: (mensagem: string) => void }

export default function Eventos({ aoMudar }: Props) {
  const [eventos, setEventos] = useState<Evento[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  // null = painel fechado; sem id = nova cavalgada
  const [editando, setEditando] = useState<{ id?: number; dados: EventoDados } | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)
  const [erroForm, setErroForm] = useState('')
  const seletorFoto = useRef<HTMLInputElement>(null)
  const seletorGaleria = useRef<HTMLInputElement>(null)
  // posição da foto da galeria que está sendo trocada; null = adicionando novas
  const trocandoIndice = useRef<number | null>(null)

  async function carregar() {
    try {
      const resposta = await chamarApi('/api/admin/eventos')
      if (!resposta.ok) throw new Error()
      setEventos(await resposta.json())
      setErro('')
    } catch {
      setErro('Não foi possível carregar as cavalgadas.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  const hoje = new Date().toISOString().slice(0, 10)
  const proximas = eventos.filter((e) => e.data >= hoje && e.status !== 'ENCERRADO').length
  const abertas = eventos.filter((e) => e.status === 'ABERTO').length
  const esgotadas = eventos.filter((e) => e.status === 'ESGOTADO').length
  // A home mostra as 3 primeiras (na ordem daqui) entre as que ainda não passaram.
  const naHome = new Set(eventos.filter((e) => e.data >= hoje).slice(0, 3).map((e) => e.id))

  function abrirEdicao(evento: Evento) {
    const { id, ...dados } = evento
    setErroForm('')
    setEditando({ id, dados: { ...dados, horario: dados.horario.slice(0, 5), imagemUrl: dados.imagemUrl ?? '', fotos: dados.fotos ?? [], adicionais: dados.adicionais ?? [] } })
  }

  function abrirNovo() {
    setErroForm('')
    setEditando({ dados: vazio })
  }

  function campo<K extends keyof EventoDados>(nome: K, valor: EventoDados[K]) {
    setEditando((atual) => atual && { ...atual, dados: { ...atual.dados, [nome]: valor } })
  }

  async function escolherFoto(arquivo: File | undefined) {
    if (!arquivo) return
    setEnviandoFoto(true)
    setErroForm('')
    try {
      campo('imagemUrl', await enviarFoto(arquivo))
    } catch (e) {
      setErroForm((e as Error).message)
    } finally {
      setEnviandoFoto(false)
      if (seletorFoto.current) seletorFoto.current.value = ''
    }
  }

  function escolherGaleria(indice: number | null) {
    trocandoIndice.current = indice
    seletorGaleria.current?.click()
  }

  // Envia as fotos escolhidas: uma troca a foto clicada, várias são adicionadas ao fim da galeria.
  async function enviarGaleria(arquivos: FileList | null) {
    if (!arquivos || arquivos.length === 0) return
    const indice = trocandoIndice.current
    setEnviandoFoto(true)
    setErroForm('')
    try {
      const urls: string[] = []
      for (const arquivo of Array.from(arquivos)) urls.push(await enviarFoto(arquivo))
      setEditando((atual) => {
        if (!atual) return atual
        const fotos = [...atual.dados.fotos]
        if (indice !== null) fotos[indice] = urls[0]
        else fotos.push(...urls)
        return { ...atual, dados: { ...atual.dados, fotos } }
      })
    } catch (e) {
      setErroForm((e as Error).message)
    } finally {
      setEnviandoFoto(false)
      if (seletorGaleria.current) seletorGaleria.current.value = ''
    }
  }

  function mudarAdicional(indice: number, mudanca: Partial<Adicional>) {
    campo('adicionais', (editando?.dados.adicionais ?? []).map((a, i) => (i === indice ? { ...a, ...mudanca } : a)))
  }

  function moverFotoGaleria(indice: number, passo: -1 | 1) {
    const fotos = [...(editando?.dados.fotos ?? [])]
    const destino = indice + passo
    if (destino < 0 || destino >= fotos.length) return
    ;[fotos[indice], fotos[destino]] = [fotos[destino], fotos[indice]]
    campo('fotos', fotos)
  }

  function removerFotoGaleria(indice: number) {
    campo('fotos', (editando?.dados.fotos ?? []).filter((_, i) => i !== indice))
  }

  // Troca o card de lugar com o vizinho e já salva a nova ordem.
  async function mover(indice: number, passo: -1 | 1) {
    const destino = indice + passo
    if (destino < 0 || destino >= eventos.length) return
    const nova = [...eventos]
    ;[nova[indice], nova[destino]] = [nova[destino], nova[indice]]
    setEventos(nova)
    const resposta = await chamarApi('/api/admin/eventos/ordem', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: nova.map((e) => e.id) }),
    }).catch(() => null)
    if (!resposta || !resposta.ok) {
      aoMudar('Não foi possível mudar a ordem.')
      carregar()
    }
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    if (!editando) return
    setSalvando(true)
    setErroForm('')
    const resposta = await chamarApi(
      editando.id ? `/api/admin/eventos/${editando.id}` : '/api/admin/eventos',
      {
        method: editando.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editando.dados),
      },
    ).catch(() => null)
    setSalvando(false)
    if (!resposta || !resposta.ok) {
      setErroForm('Não foi possível salvar. Confira os campos e tente de novo.')
      return
    }
    aoMudar(editando.id ? 'Cavalgada atualizada.' : 'Cavalgada criada.')
    setEditando(null)
    carregar()
  }

  async function excluir(evento: Evento) {
    if (!window.confirm(`Excluir "${evento.titulo}"? Isso não pode ser desfeito.`)) return
    const resposta = await chamarApi(`/api/admin/eventos/${evento.id}`, { method: 'DELETE' }).catch(() => null)
    if (resposta?.status === 409) return aoMudar('Esta cavalgada já tem pedidos. Mude o status para Encerrado.')
    if (!resposta || !resposta.ok) return aoMudar('Não foi possível excluir.')
    aoMudar('Cavalgada excluída.')
    carregar()
  }

  return (
    <>
      <div className="pagina-topo">
        <div>
          <h1>Cavalgadas</h1>
          <p className="suave">
            Use as setas para mudar a ordem. As 3 primeiras que ainda não passaram aparecem no carrossel da home;
            a agenda do site continua por data.
          </p>
        </div>
        <button className="botao botao-laranja" onClick={abrirNovo}>+ Nova cavalgada</button>
      </div>

      <div className="numeros">
        <div className="numero-card"><span>Total</span><strong>{eventos.length}</strong></div>
        <div className="numero-card"><span>Próximas</span><strong>{proximas}</strong></div>
        <div className="numero-card"><span>Abertas</span><strong>{abertas}</strong></div>
        <div className="numero-card"><span>Esgotadas</span><strong>{esgotadas}</strong></div>
      </div>

      {erro && <p className="erro">{erro}</p>}
      {carregando && <p className="suave">Carregando...</p>}
      {!carregando && !erro && eventos.length === 0 && (
        <div className="vazio">Nenhuma cavalgada cadastrada ainda. Clique em “Nova cavalgada” para começar.</div>
      )}

      <div className="grade-eventos">
        {eventos.map((e, indice) => {
          const { dia, mes, ano } = partesDaData(e.data)
          return (
            <article className="cartao-evento" key={e.id}>
              <div className="cartao-foto">
                {e.imagemUrl
                  ? <img src={e.imagemUrl} alt="" onError={(ev) => { ev.currentTarget.style.display = 'none' }} />
                  : <span>Sem foto</span>}
                <div className="data-chip"><strong>{dia}</strong><span>{mes}</span></div>
                <span className={`selo selo-${e.status.toLowerCase()}`}>{nomeStatus[e.status]}</span>
                <div className="ordem">
                  <button type="button" aria-label="Mover para antes" disabled={indice === 0} onClick={() => mover(indice, -1)}>‹</button>
                  <span>{indice + 1}</span>
                  <button type="button" aria-label="Mover para depois" disabled={indice === eventos.length - 1} onClick={() => mover(indice, 1)}>›</button>
                </div>
                {naHome.has(e.id) && <span className="na-home">Na home</span>}
              </div>
              <div className="cartao-corpo">
                <h3>{e.titulo}</h3>
                <p className="suave">{e.cidade} · {e.horario.slice(0, 5)} · {ano}</p>
                <div className="cartao-linha">
                  <strong className={e.preco === 0 ? 'texto-gratis' : ''}>{e.preco === 0 ? 'Entrada grátis' : dinheiro(e.preco)}</strong>
                  <span className="suave">{e.vagas} vagas</span>
                </div>
              </div>
              <div className="cartao-acoes">
                <button className="botao botao-borda" onClick={() => abrirEdicao(e)}>Editar</button>
                <button className="botao botao-perigo" onClick={() => excluir(e)}>Excluir</button>
              </div>
            </article>
          )
        })}
      </div>

      {editando && (
        <div className="fundo-painel" onClick={() => setEditando(null)}>
          <form className="painel" onSubmit={salvar} onClick={(ev) => ev.stopPropagation()}>
            <header className="painel-topo">
              <h2>{editando.id ? 'Editar cavalgada' : 'Nova cavalgada'}</h2>
              <button type="button" className="fechar" aria-label="Fechar" onClick={() => setEditando(null)}>×</button>
            </header>

            <div className="painel-corpo">
              <div>
                <span className="rotulo">Foto</span>
                <div
                  className={`foto-envio ${editando.dados.imagemUrl ? 'com-foto' : ''}`}
                  onClick={() => seletorFoto.current?.click()}
                >
                  {editando.dados.imagemUrl
                    ? <img src={editando.dados.imagemUrl} alt="Prévia da foto" />
                    : <p>{enviandoFoto ? 'Enviando...' : 'Clique para escolher uma foto'}<small>PNG, JPG ou WEBP · até 5 MB</small></p>}
                </div>
                <input
                  ref={seletorFoto}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  onChange={(ev) => escolherFoto(ev.target.files?.[0])}
                />
                {editando.dados.imagemUrl && (
                  <div className="foto-botoes">
                    <button type="button" className="link" onClick={() => seletorFoto.current?.click()}>
                      {enviandoFoto ? 'Enviando...' : 'Trocar foto'}
                    </button>
                    <button type="button" className="link link-perigo" onClick={() => campo('imagemUrl', '')}>Remover</button>
                  </div>
                )}
              </div>

              <div>
                <span className="rotulo">Fotos do carrossel <small>(aparecem na página da cavalgada, depois da foto de capa)</small></span>
                <div className="galeria-adm">
                  {editando.dados.fotos.map((url, i) => (
                    <div className="galeria-item" key={url + i}>
                      <img src={url} alt={`Foto ${i + 1}`} />
                      <button type="button" className="galeria-trocar" onClick={() => escolherGaleria(i)}>Trocar</button>
                      <button type="button" className="galeria-remover" aria-label="Excluir foto" onClick={() => removerFotoGaleria(i)}>×</button>
                      <div className="galeria-ordem">
                        <button type="button" aria-label="Mover para antes" disabled={i === 0} onClick={() => moverFotoGaleria(i, -1)}>‹</button>
                        <button type="button" aria-label="Mover para depois" disabled={i === editando.dados.fotos.length - 1} onClick={() => moverFotoGaleria(i, 1)}>›</button>
                      </div>
                    </div>
                  ))}
                  <button type="button" className="galeria-adicionar" disabled={enviandoFoto || editando.dados.fotos.length >= 20} onClick={() => escolherGaleria(null)}>
                    {enviandoFoto ? 'Enviando...' : '+ Adicionar fotos'}
                  </button>
                </div>
                <input
                  ref={seletorGaleria}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  hidden
                  onChange={(ev) => enviarGaleria(ev.target.files)}
                />
              </div>

              <label>Título
                <input required maxLength={150} value={editando.dados.titulo} onChange={(e) => campo('titulo', e.target.value)} />
              </label>
              <label>Descrição
                <textarea required rows={4} value={editando.dados.descricao} onChange={(e) => campo('descricao', e.target.value)} />
              </label>
              <div className="duas-colunas">
                <label>Data
                  <input required type="date" value={editando.dados.data} onChange={(e) => campo('data', e.target.value)} />
                </label>
                <label>Horário
                  <input required type="time" value={editando.dados.horario} onChange={(e) => campo('horario', e.target.value)} />
                </label>
              </div>
              <div className="duas-colunas">
                <label>Local
                  <input required maxLength={150} value={editando.dados.local} onChange={(e) => campo('local', e.target.value)} />
                </label>
                <label>Cidade
                  <input required maxLength={100} value={editando.dados.cidade} onChange={(e) => campo('cidade', e.target.value)} />
                </label>
              </div>
              <div className="tres-colunas">
                <label>Preço (R$)
                  <input type="number" min={0} step="0.01" placeholder="0" value={editando.dados.preco || ''} onChange={(e) => campo('preco', Number(e.target.value))} />
                  <button
                    type="button"
                    className={`botao-gratis ${editando.dados.preco === 0 ? 'ativo' : ''}`}
                    onClick={() => campo('preco', 0)}
                  >
                    {editando.dados.preco === 0 ? '✓ Entrada grátis' : 'Entrada grátis'}
                  </button>
                </label>
                <label>Vagas
                  <input type="number" min={0} step={1} placeholder="0" value={editando.dados.vagas || ''} onChange={(e) => campo('vagas', Number(e.target.value))} />
                </label>
                <label>Status
                  <select value={editando.dados.status} onChange={(e) => campo('status', e.target.value as StatusEvento)}>
                    <option value="ABERTO">Aberto</option>
                    <option value="ESGOTADO">Esgotado</option>
                    <option value="ENCERRADO">Encerrado</option>
                  </select>
                </label>
              </div>
              <label>O que está incluso no ingresso (opcional)
                <textarea rows={2} maxLength={300} placeholder="Ex.: Passeio guiado e café da manhã" value={editando.dados.descricaoIngresso ?? ''} onChange={(e) => campo('descricaoIngresso', e.target.value)} />
              </label>
              <div>
                <span className="rotulo">Adicionais <small>(almoço, bebida... — sem itens, o site não mostra nada)</small></span>
                {editando.dados.adicionais.length > 0 && (
                  <div className="adicional-cabecalho">
                    <span>Nome</span><span>Valor (R$)</span><span>Limite</span><span />
                  </div>
                )}
                {editando.dados.adicionais.map((a, i) => (
                  <div className="adicional-item" key={a.id ?? `novo-${i}`}>
                  <div className="adicional-linha">
                    <input required maxLength={80} placeholder="Ex.: Almoço" aria-label="Nome do adicional" value={a.nome} onChange={(e) => mudarAdicional(i, { nome: e.target.value })} />
                    <input type="number" min={0} step="0.01" placeholder="0" aria-label="Valor" value={a.preco || ''} onChange={(e) => mudarAdicional(i, { preco: Number(e.target.value) })} />
                    <input type="number" min={1} step={1} placeholder="Sem limite" aria-label="Limite de quantidade" value={a.limite ?? ''} onChange={(e) => mudarAdicional(i, { limite: e.target.value === '' ? null : Number(e.target.value) })} />
                    <button type="button" className="adicional-remover" aria-label="Remover adicional" onClick={() => campo('adicionais', editando.dados.adicionais.filter((_, j) => j !== i))}>×</button>
                  </div>
                  <textarea rows={2} maxLength={300} placeholder="Descrição (opcional). Ex.: arroz, feijão, batata e carne" aria-label="Descrição do adicional" value={a.descricao ?? ''} onChange={(e) => mudarAdicional(i, { descricao: e.target.value })} />
                  </div>
                ))}
                <button type="button" className="link adicional-novo" disabled={editando.dados.adicionais.length >= 30} onClick={() => campo('adicionais', [...editando.dados.adicionais, { nome: '', preco: 0, limite: null }])}>
                  + Adicionar item
                </button>
              </div>

              {erroForm && <p className="erro">{erroForm}</p>}
            </div>

            <footer className="painel-rodape">
              <button type="button" className="botao botao-borda" onClick={() => setEditando(null)}>Cancelar</button>
              <button type="submit" className="botao botao-laranja" disabled={salvando || enviandoFoto}>
                {salvando ? 'Salvando...' : 'Salvar'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </>
  )
}
