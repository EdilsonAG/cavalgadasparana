import { useEffect, useState } from 'react'
import { chamarApi } from '../autenticacao'
import type { Log } from '../tipos'

const nomeAcao = { CRIOU: 'Criou', EDITOU: 'Editou', EXCLUIU: 'Excluiu' }

const quando = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export default function Historico() {
  const [logs, setLogs] = useState<Log[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    chamarApi('/api/admin/logs')
      .then(async (resposta) => {
        if (!resposta.ok) throw new Error()
        setLogs(await resposta.json())
      })
      .catch(() => setErro('Não foi possível carregar o histórico.'))
      .finally(() => setCarregando(false))
  }, [])

  return (
    <>
      <div className="pagina-topo">
        <div>
          <h1>Histórico</h1>
          <p className="suave">Quem mudou o quê, e quando. As últimas 200 alterações.</p>
        </div>
      </div>

      {erro && <p className="erro">{erro}</p>}
      {carregando && <p className="suave">Carregando...</p>}
      {!carregando && !erro && logs.length === 0 && <div className="vazio">Nenhuma alteração registrada ainda.</div>}

      <div className="linha-do-tempo">
        {logs.map((log) => (
          <article className="log" key={log.id}>
            <div className="avatar">{log.usuario.charAt(0).toUpperCase()}</div>
            <div className="log-corpo">
              <p>
                <strong>{log.usuario}</strong> <span className={`etiqueta etiqueta-${log.acao.toLowerCase()}`}>{nomeAcao[log.acao]}</span>
              </p>
              <p className="log-descricao">{log.descricao}</p>
              <p className="suave">{quando(log.criadoEm)}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
