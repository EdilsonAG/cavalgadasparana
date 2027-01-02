import { useEffect, useState } from 'react'
import { chamarApi } from '../autenticacao'
import type { Pedido, StatusPedido } from '../tipos'

const nomeStatus: Record<StatusPedido, string> = {
  PENDENTE: 'Pendente', PAGO: 'Pago', RETIRADO: 'Retirado', CANCELADO: 'Cancelado',
}

const dinheiro = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function formatarCpf(cpf: string) {
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')
}

type Props = { admin: boolean; aoMudar: (mensagem: string) => void }

export default function Pedidos({ admin, aoMudar }: Props) {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')

  async function carregar() {
    try {
      const resposta = await chamarApi('/api/admin/pedidos')
      if (!resposta.ok) throw new Error()
      setPedidos(await resposta.json())
      setErro('')
    } catch {
      setErro('Não foi possível carregar os pedidos.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  async function mudarStatus(pedido: Pedido, status: StatusPedido) {
    const resposta = await chamarApi(`/api/admin/pedidos/${pedido.id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => null)
    if (!resposta || !resposta.ok) return aoMudar('Não foi possível mudar o status.')
    const atualizado: Pedido = await resposta.json()
    setPedidos((lista) => lista.map((p) => (p.id === atualizado.id ? atualizado : p)))
    aoMudar(`Pedido ${pedido.codigo}: ${nomeStatus[status]}.`)
  }

  // Busca por código, nome ou CPF (com ou sem pontuação): é o que se usa na hora da retirada.
  const termo = busca.trim().toLowerCase()
  const termoNumeros = termo.replace(/\D/g, '')
  const filtrados = pedidos.filter((p) => !termo
    || p.codigo.toLowerCase().includes(termo)
    || p.nome.toLowerCase().includes(termo)
    || (termoNumeros !== '' && ((p.cpf ?? '').includes(termoNumeros) || p.telefone.includes(termoNumeros))))

  const pendentes = pedidos.filter((p) => p.status === 'PENDENTE').length
  const aRetirar = pedidos.filter((p) => p.status === 'PAGO').length

  return (
    <>
      <div className="pagina-topo">
        <div>
          <h1>Pedidos</h1>
          <p className="suave">Quem comprou ingresso e adicionais pelo site. Busque pelo código, nome, telefone ou CPF na hora da retirada.</p>
        </div>
      </div>

      <div className="numeros">
        <div className="numero-card"><span>Total</span><strong>{pedidos.length}</strong></div>
        <div className="numero-card"><span>Pendentes</span><strong>{pendentes}</strong></div>
        <div className="numero-card"><span>Pagos, a retirar</span><strong>{aRetirar}</strong></div>
      </div>

      <input
        className="busca-pedido"
        type="search"
        placeholder="Buscar por código, nome, telefone ou CPF"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
      />

      {erro && <p className="erro">{erro}</p>}
      {carregando && <p className="suave">Carregando...</p>}
      {!carregando && !erro && filtrados.length === 0 && (
        <div className="vazio">{pedidos.length === 0 ? 'Nenhum pedido ainda.' : 'Nenhum pedido encontrado.'}</div>
      )}

      <div className="lista-pedidos">
        {filtrados.map((p) => (
          <article className="pedido-card" key={p.id}>
            <header>
              <div>
                <span className="pedido-codigo-adm">{p.codigo}</span>
                <span className="suave"> · {p.eventoTitulo}</span>
              </div>
              <select value={p.status} disabled={!admin && p.status === 'CANCELADO'} onChange={(e) => mudarStatus(p, e.target.value as StatusPedido)}>
                {(Object.keys(nomeStatus) as StatusPedido[])
                  .filter((s) => admin || s !== 'CANCELADO' || p.status === 'CANCELADO')
                  .map((s) => <option key={s} value={s}>{nomeStatus[s]}</option>)}
              </select>
            </header>
            <div className="pedido-grade">
              <div>
                <strong>{p.nome}</strong>
                <p className="suave">{p.telefone}</p>
                {p.cpf && <p className="suave">CPF {formatarCpf(p.cpf)}</p>}
                {p.email && <p className="suave">{p.email}</p>}
                {p.endereco && <p className="suave">{p.endereco}</p>}
              </div>
              <div>
                <p>{p.ingressos}x ingresso ({p.precoIngresso === 0 ? 'grátis' : dinheiro(p.precoIngresso)})</p>
                {p.itens.map((i, n) => <p key={n}>{i.quantidade}x {i.nome} ({dinheiro(i.preco)})</p>)}
                <p className="pedido-total-adm">Total {dinheiro(p.total)}</p>
                <p className="suave">{new Date(p.criadoEm).toLocaleString('pt-BR')} · {p.metodo}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
