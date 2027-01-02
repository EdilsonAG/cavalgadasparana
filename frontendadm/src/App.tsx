import { useEffect, useState } from 'react'
import { chamarApi, keycloak } from './autenticacao'
import Eventos from './pages/Eventos'
import Historico from './pages/Historico'
import Pedidos from './pages/Pedidos'
import SiteConteudo from './pages/SiteConteudo'

type Tela = 'eventos' | 'pedidos' | 'site' | 'historico'

export default function App() {
  // Começa em Pedidos, a tela que todos podem ver; o admin é levado para Cavalgadas.
  const [tela, setTela] = useState<Tela>('pedidos')
  const [admin, setAdmin] = useState(false)
  const [usuario, setUsuario] = useState('')
  const [semPermissao, setSemPermissao] = useState(false)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    chamarApi('/api/admin/eu')
      .then(async (resposta) => {
        if (resposta.status === 403) return setSemPermissao(true)
        if (!resposta.ok) return
        const eu = await resposta.json()
        setUsuario(eu.usuario)
        setAdmin(eu.admin)
        if (eu.admin) setTela('eventos')
      })
      .catch(() => setAviso('Não foi possível falar com o backend.'))
  }, [])

  // O aviso some sozinho depois de alguns segundos.
  useEffect(() => {
    if (!aviso) return
    const timer = setTimeout(() => setAviso(''), 3500)
    return () => clearTimeout(timer)
  }, [aviso])

  if (semPermissao) {
    return (
      <div className="tela-cheia">
        <div className="cartao-aviso">
          <h2>Sem permissão</h2>
          <p className="suave">Seu usuário não tem acesso a este painel.</p>
          <button className="botao botao-borda" onClick={() => keycloak.logout({ redirectUri: `${window.location.origin}/` })}>
            Sair
          </button>
        </div>
      </div>
    )
  }

  // Só monta o painel depois de saber quem é o usuário, para o atendente não ver os menus do admin.
  if (!usuario) {
    return <div className="tela-cheia"><p className="suave">{aviso || 'Carregando...'}</p></div>
  }

  return (
    <div className="layout">
      <aside className="lateral">
        <div className="marca">
          <div className="marca-icone">C</div>
          <div>Cavalgadas Paraná<span>Painel do adm</span></div>
        </div>
        <nav>
          {admin && (
            <button className={tela === 'eventos' ? 'ativo' : ''} onClick={() => setTela('eventos')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
              Cavalgadas
            </button>
          )}
          <button className={tela === 'pedidos' ? 'ativo' : ''} onClick={() => setTela('pedidos')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l1 4v12H5V8z" /><path d="M9 11a3 3 0 0 0 6 0" /></svg>
            Pedidos
          </button>
          {admin && (
            <>
              <button className={tela === 'site' ? 'ativo' : ''} onClick={() => setTela('site')}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M9 9v11" /></svg>
                Site
              </button>
              <button className={tela === 'historico' ? 'ativo' : ''} onClick={() => setTela('historico')}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                Histórico
              </button>
            </>
          )}
        </nav>
        <div className="lateral-rodape">
          <div className="avatar">{usuario.charAt(0).toUpperCase()}</div>
          <p>{usuario}</p>
          <button onClick={() => keycloak.logout({ redirectUri: `${window.location.origin}/` })}>Sair</button>
        </div>
      </aside>

      <main>
        {tela === 'eventos' && <Eventos aoMudar={setAviso} />}
        {tela === 'pedidos' && <Pedidos admin={admin} aoMudar={setAviso} />}
        {tela === 'site' &&<SiteConteudo aoMudar={setAviso} />}
        {tela === 'historico' && <Historico />}
      </main>

      {aviso && <div className="aviso-flutuante">{aviso}</div>}
    </div>
  )
}
