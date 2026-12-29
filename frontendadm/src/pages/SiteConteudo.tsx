import { useEffect, useRef, useState, type FormEvent } from 'react'
import { chamarApi, enviarFoto } from '../autenticacao'
import type { Site } from '../tipos'

const MAX_BLOCOS = 8

type Props = { aoMudar: (mensagem: string) => void }

export default function SiteConteudo({ aoMudar }: Props) {
  const [site, setSite] = useState<Site | null>(null)
  const [erro, setErro] = useState('')
  const [erroForm, setErroForm] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)
  const seletorFoto = useRef<HTMLInputElement>(null)

  useEffect(() => {
    chamarApi('/api/admin/site')
      .then(async (resposta) => {
        if (!resposta.ok) throw new Error()
        setSite(await resposta.json())
      })
      .catch(() => setErro('Não foi possível carregar o conteúdo do site.'))
  }, [])

  if (erro) return <p className="erro">{erro}</p>
  if (!site) return <p className="suave">Carregando...</p>

  function mudar<K extends keyof Site>(campo: K, valor: Site[K]) {
    setSite((atual) => atual && { ...atual, [campo]: valor })
  }

  function mudarBloco(indice: number, campo: 'numero' | 'rotulo', valor: string) {
    mudar('numeros', site!.numeros.map((b, i) => (i === indice ? { ...b, [campo]: valor } : b)))
  }

  function moverBloco(indice: number, passo: -1 | 1) {
    const destino = indice + passo
    if (destino < 0 || destino >= site!.numeros.length) return
    const nova = [...site!.numeros]
    ;[nova[indice], nova[destino]] = [nova[destino], nova[indice]]
    mudar('numeros', nova)
  }

  async function escolherFoto(arquivo: File | undefined) {
    if (!arquivo) return
    setEnviandoFoto(true)
    setErroForm('')
    try {
      mudar('destaqueFoto', await enviarFoto(arquivo))
    } catch (e) {
      setErroForm((e as Error).message)
    } finally {
      setEnviandoFoto(false)
      if (seletorFoto.current) seletorFoto.current.value = ''
    }
  }

  async function salvar(e: FormEvent) {
    e.preventDefault()
    setErroForm('')
    const whatsapp = site!.whatsapp.replace(/\D/g, '')
    if (whatsapp.length < 10 || whatsapp.length > 15) {
      return setErroForm('WhatsApp precisa ter só números, com DDI e DDD. Exemplo: 5541999999999.')
    }
    // Linha totalmente vazia é descartada; linha pela metade é erro.
    const numeros = site!.numeros.filter((b) => b.numero.trim() || b.rotulo.trim())
    if (numeros.some((b) => !b.numero.trim() || !b.rotulo.trim())) {
      return setErroForm('Preencha o número e o nome de cada bloco, ou remova o bloco.')
    }

    setSalvando(true)
    const resposta = await chamarApi('/api/admin/site', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...site, whatsapp, numeros }),
    }).catch(() => null)
    setSalvando(false)
    if (!resposta || !resposta.ok) return setErroForm('Não foi possível salvar. Confira os campos e tente de novo.')
    setSite(await resposta.json())
    aoMudar('Site atualizado.')
  }

  return (
    <>
      <div className="pagina-topo">
        <div>
          <h1>Site</h1>
          <p className="suave">Os blocos da home e os contatos. O que você salvar aqui aparece no site em seguida.</p>
        </div>
      </div>

      <form className="site-form" onSubmit={salvar}>
        <section className="secao-card">
          <h2>Destaque da home</h2>
          <p className="suave">A foto grande com a frase, ao lado dos números.</p>
          <div className="destaque-grade">
            <div>
              <div className={`foto-envio ${site.destaqueFoto ? 'com-foto' : ''}`} onClick={() => seletorFoto.current?.click()}>
                {site.destaqueFoto
                  ? <img src={site.destaqueFoto} alt="Prévia da foto de destaque" />
                  : <p>{enviandoFoto ? 'Enviando...' : 'Clique para escolher uma foto'}<small>PNG, JPG ou WEBP · até 5 MB</small></p>}
              </div>
              <input ref={seletorFoto} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(ev) => escolherFoto(ev.target.files?.[0])} />
              <div className="foto-botoes">
                <button type="button" className="link" onClick={() => seletorFoto.current?.click()}>
                  {enviandoFoto ? 'Enviando...' : site.destaqueFoto ? 'Trocar foto' : 'Escolher foto'}
                </button>
                {site.destaqueFoto && <button type="button" className="link link-perigo" onClick={() => mudar('destaqueFoto', '')}>Remover</button>}
              </div>
            </div>
            <label>Frase sobre a foto
              <input required maxLength={120} value={site.destaqueTexto} onChange={(e) => mudar('destaqueTexto', e.target.value)} />
            </label>
          </div>
        </section>

        <section className="secao-card">
          <h2>Números</h2>
          <p className="suave">Os blocos pequenos ao lado da foto, na ordem em que aparecem. Até {MAX_BLOCOS}.</p>
          <div className="blocos">
            {site.numeros.map((bloco, i) => (
              <div className="bloco-linha" key={i}>
                <input className="bloco-numero" placeholder="+40" maxLength={20} value={bloco.numero} onChange={(e) => mudarBloco(i, 'numero', e.target.value)} />
                <input placeholder="cavalgadas" maxLength={60} value={bloco.rotulo} onChange={(e) => mudarBloco(i, 'rotulo', e.target.value)} />
                <div className="bloco-acoes">
                  <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => moverBloco(i, -1)}>↑</button>
                  <button type="button" aria-label="Descer" disabled={i === site.numeros.length - 1} onClick={() => moverBloco(i, 1)}>↓</button>
                  <button type="button" aria-label="Remover bloco" className="remover" onClick={() => mudar('numeros', site.numeros.filter((_, j) => j !== i))}>×</button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="botao botao-borda"
            disabled={site.numeros.length >= MAX_BLOCOS}
            onClick={() => mudar('numeros', [...site.numeros, { numero: '', rotulo: '' }])}
          >
            + Adicionar bloco
          </button>
        </section>

        <section className="secao-card">
          <h2>Contato</h2>
          <p className="suave">Aparece no rodapé e nos botões do site. Deixe e-mail ou Instagram em branco para escondê-los.</p>
          <div className="contato-grade">
            <label>WhatsApp (obrigatório)
              <input required inputMode="numeric" placeholder="5541999999999" value={site.whatsapp} onChange={(e) => mudar('whatsapp', e.target.value)} />
              <small>Só números, com DDI e DDD.</small>
            </label>
            <label>E-mail
              <input type="email" maxLength={150} placeholder="(vazio = não mostrar)" value={site.email} onChange={(e) => mudar('email', e.target.value)} />
            </label>
            <label>Instagram
              <input maxLength={60} placeholder="(vazio = não mostrar)" value={site.instagram} onChange={(e) => mudar('instagram', e.target.value)} />
            </label>
          </div>
        </section>

        {erroForm && <p className="erro">{erroForm}</p>}
        <div className="site-salvar">
          <button type="submit" className="botao botao-laranja" disabled={salvando || enviandoFoto}>
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </>
  )
}
