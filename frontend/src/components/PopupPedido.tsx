import { useEffect, useState, type FormEvent } from 'react'
import { buscarStatusPedido, criarPedido, listarMetodos } from '../services/api'
import type { Evento, MetodoPagamento, PedidoCriado } from '../types'

const dinheiro = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

// Máscaras só visuais: o campo mostra "(41) 99999-8888", o backend guarda só os números.
function formatarTelefone(valor: string) {
  const n = valor.replace(/\D/g, '').slice(0, 11)
  if (n.length <= 2) return n ? `(${n}` : ''
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
}

function formatarCpf(valor: string) {
  const n = valor.replace(/\D/g, '').slice(0, 11)
  return n.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1-$2')
}

type Props = { evento: Evento; aoFechar: () => void }

export default function PopupPedido({ evento, aoFechar }: Props) {
  const adicionais = evento.adicionais ?? []
  const [ingressos, setIngressos] = useState(1)
  const [quantidades, setQuantidades] = useState<Record<number, number>>({})
  const [dados, setDados] = useState({ nome: '', cpf: '', email: '', telefone: '', endereco: '' })
  const [metodos, setMetodos] = useState<MetodoPagamento[]>([])
  const [metodo, setMetodo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [criado, setCriado] = useState<PedidoCriado | null>(null)

  const [copiado, setCopiado] = useState(false)

  const [pixCopiado, setPixCopiado] = useState(false)
  const [idCopiado, setIdCopiado] = useState(false)

  async function copiar(codigo: string, marcarCopiado: (copiado: boolean) => void) {
    try {
      await navigator.clipboard.writeText(codigo)
      marcarCopiado(true)
    } catch {
      // Sem HTTPS o navegador bloqueia a cópia automática.
      window.prompt('Copie o código:', codigo)
    }
  }

  useEffect(() => {
    listarMetodos()
      .then(setMetodos)
      .catch(() => setErro('Não foi possível carregar as formas de pagamento.'))
  }, [])

  const [pago, setPago] = useState(false)

  // Com o Pix na tela, pergunta a cada 3 segundos se o pagamento já chegou.
  useEffect(() => {
    if (criado?.pagamento.tipo !== 'PIX' || pago) return
    const relogio = setInterval(() => {
      buscarStatusPedido(criado.codigo)
        .then((status) => { if (status === 'PAGO') setPago(true) })
        .catch(() => {}) // falhou agora: tenta de novo na próxima
    }, 3000)
    return () => clearInterval(relogio)
  }, [criado, pago])

  // Esc fecha o popup.
  useEffect(() => {
    const aoApertar = (e: KeyboardEvent) => { if (e.key === 'Escape') aoFechar() }
    window.addEventListener('keydown', aoApertar)
    return () => window.removeEventListener('keydown', aoApertar)
  }, [aoFechar])

  const total = evento.preco * ingressos
    + adicionais.reduce((soma, a) => soma + a.preco * (quantidades[a.id] ?? 0), 0)

  function mudarQuantidade(id: number, novo: number, maximo: number | null) {
    const limitado = Math.max(0, maximo === null ? novo : Math.min(novo, maximo))
    setQuantidades((atual) => ({ ...atual, [id]: limitado }))
  }

  function campo(nome: keyof typeof dados, valor: string) {
    setDados((atual) => ({ ...atual, [nome]: valor }))
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      const resultado = await criarPedido(evento.id, {
        ...dados,
        ingressos,
        metodo,
        adicionais: adicionais
          .filter((a) => (quantidades[a.id] ?? 0) > 0)
          .map((a) => ({ adicionalId: a.id, quantidade: quantidades[a.id] })),
      })
      setCriado(resultado)
    } catch (e) {
      setErro((e as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="pedido-fundo" onClick={aoFechar}>
      <div className="pedido-popup" role="dialog" aria-modal="true" onClick={(ev) => ev.stopPropagation()}>
        <header className="pedido-topo">
          <h2>{criado ? 'Pedido registrado' : 'Seu pedido'}</h2>
          <button type="button" className="pedido-fechar" aria-label="Fechar" onClick={aoFechar}>×</button>
        </header>

        {criado ? (
          <div className="pedido-corpo pedido-pronto">
            <div className="pedido-salvo" role="status">
              <span aria-hidden="true">✓</span>
              <strong>{pago ? 'Pagamento confirmado!' : 'Seu código está salvo no sistema'}</strong>
              <p>
                {criado.pagamento.tipo === 'PIX' && !pago
                  ? 'Pague o Pix abaixo antes de fechar esta tela.'
                  : 'Pode fechar esta tela sem preocupação.'}
                {' '}Se esquecer o código, no dia é só dizer o seu nome.
              </p>
            </div>
            <p>Seu código do pedido:</p>
            <div className="pedido-codigo">{criado.codigo}</div>
            <button type="button" className="botao botao-borda" onClick={() => copiar(criado.codigo, setCopiado)}>
              {copiado ? '✓ Código copiado' : 'Copiar código'}
            </button>
            <p className="pedido-total-linha">Total: <strong>{dinheiro(criado.total)}</strong></p>
            {criado.pagamento.tipo === 'ABRIR_LINK' && (
              <a className="botao botao-laranja" href={criado.pagamento.url} target="_blank" rel="noreferrer">
                Continuar no WhatsApp
              </a>
            )}
            {criado.pagamento.tipo === 'PIX' && !pago && (
              <>
                <img src={criado.pagamento.url} alt="QR Code do Pix" width={228} height={228} />
                <p>O Pix vale por 30 minutos.</p>
                <button
                  type="button"
                  className="botao botao-laranja"
                  onClick={() => copiar(criado.pagamento.copiaECola!, setPixCopiado)}
                >
                  {pixCopiado ? '✓ Pix copiado' : 'Copiar Pix copia e cola'}
                </button>
                <small>ID do Pix: {criado.pagamento.id}</small>
                <button type="button" className="botao botao-borda" onClick={() => copiar(criado.pagamento.id!, setIdCopiado)}>
                  {idCopiado ? '✓ ID copiado' : 'Copiar ID'}
                </button>
              </>
            )}
            <button type="button" className="botao" onClick={aoFechar}>Fechar</button>
          </div>
        ) : (
          <form onSubmit={enviar}>
            <div className="pedido-corpo">
              <section>
                <h3>Ingressos</h3>
                <div className="pedido-linha marcado">
                  <span>
                    <strong>{evento.titulo}</strong>
                    {evento.descricaoIngresso && <small>{evento.descricaoIngresso}</small>}
                    <b>{evento.preco === 0 ? 'Entrada grátis' : dinheiro(evento.preco)} por pessoa</b>
                  </span>
                  <Quantidade valor={ingressos} minimo={1} maximo={Math.min(evento.vagas, 50)} aoMudar={setIngressos} />
                </div>
              </section>

              {adicionais.length > 0 && (
                <section>
                  <h3>Adicionais</h3>
                  {adicionais.map((a) => (
                    <div className={quantidades[a.id] ? 'pedido-linha marcado' : 'pedido-linha'} key={a.id}>
                      <span>
                        <strong>{a.nome}</strong>
                        {a.descricao && <small>{a.descricao}</small>}
                        <b>{a.restantes === 0 ? 'Esgotado' : dinheiro(a.preco)}</b>
                      </span>
                      <Quantidade
                        valor={quantidades[a.id] ?? 0}
                        minimo={0}
                        maximo={a.restantes ?? 100}
                        aoMudar={(n) => mudarQuantidade(a.id, n, a.restantes)}
                      />
                    </div>
                  ))}
                </section>
              )}

              <section>
                <h3>Seus dados</h3>
                <p className="pedido-aviso">Ficam salvos no sistema: no dia, é só chegar e dizer seu nome ou o código do pedido.</p>
                <div className="pedido-campos">
                  <label>
                    <span className="campo-titulo">Nome completo <em className="etiqueta etiqueta-obrigatorio">Obrigatório</em></span>
                    <input required maxLength={120} autoComplete="name" placeholder="Como você se chama" value={dados.nome} onChange={(e) => campo('nome', e.target.value)} />
                  </label>
                  <label>
                    <span className="campo-titulo">Telefone com DDD <em className="etiqueta etiqueta-obrigatorio">Obrigatório</em></span>
                    <input required type="tel" inputMode="numeric" maxLength={15} autoComplete="tel" placeholder="(41) 99999-8888" value={dados.telefone} onChange={(e) => campo('telefone', formatarTelefone(e.target.value))} />
                  </label>
                </div>
                <div className="pedido-campos pedido-opcionais">
                  <label>
                    <span className="campo-titulo">CPF <em className="etiqueta">Opcional</em></span>
                    <input inputMode="numeric" maxLength={14} placeholder="000.000.000-00" value={dados.cpf} onChange={(e) => campo('cpf', formatarCpf(e.target.value))} />
                  </label>
                  <label>
                    <span className="campo-titulo">E-mail <em className="etiqueta">Opcional</em></span>
                    <input type="email" maxLength={150} autoComplete="email" placeholder="voce@email.com" value={dados.email} onChange={(e) => campo('email', e.target.value)} />
                  </label>
                  <label className="pedido-largo">
                    <span className="campo-titulo">Endereço <em className="etiqueta">Opcional</em></span>
                    <input maxLength={250} autoComplete="street-address" placeholder="Rua, número, cidade" value={dados.endereco} onChange={(e) => campo('endereco', e.target.value)} />
                  </label>
                </div>
              </section>

              <section>
                <h3>Pagamento</h3>
                <div className="pedido-metodos">
                  {metodos.map((m) => (
                    <button
                      key={m.codigo}
                      type="button"
                      aria-pressed={metodo === m.codigo}
                      className={metodo === m.codigo ? 'pedido-metodo marcado' : 'pedido-metodo'}
                      onClick={() => setMetodo(metodo === m.codigo ? '' : m.codigo)}
                    >
                      <span className="pedido-metodo-marca" aria-hidden="true">✓</span>
                      {m.nome}
                    </button>
                  ))}
                </div>
                {!metodo && <p className="pedido-aviso">Escolha uma forma de pagamento.</p>}
              </section>

              {erro && <p className="pedido-erro">{erro}</p>}
            </div>

            <footer className="pedido-rodape">
              <div className="pedido-total">Total<strong>{dinheiro(total)}</strong></div>
              <button type="submit" className="botao botao-laranja" disabled={enviando || !metodo}>
                {enviando ? 'Enviando...' : 'Finalizar pedido'}
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>
  )
}

type QuantidadeProps = { valor: number; minimo: number; maximo: number; aoMudar: (n: number) => void }

function Quantidade({ valor, minimo, maximo, aoMudar }: QuantidadeProps) {
  return (
    <div className="pedido-quantidade">
      <button type="button" aria-label="Diminuir" disabled={valor <= minimo} onClick={() => aoMudar(valor - 1)}>−</button>
      <span>{valor}</span>
      <button type="button" aria-label="Aumentar" disabled={valor >= maximo} onClick={() => aoMudar(valor + 1)}>+</button>
    </div>
  )
}
