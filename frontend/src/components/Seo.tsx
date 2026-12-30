import { useEffect } from 'react'
import { SITE_URL } from '../config'

type Props = {
  titulo: string
  descricao: string
  caminho: string // ex.: /agenda
  imagem?: string
  jsonLd?: object // dados estruturados específicos da página (ex.: Event)
}

// Já existem no index.html; aqui só atualizamos o conteúdo de cada página.
function definirMeta(seletor: string, atributo: string, valor: string) {
  let el = document.head.querySelector(seletor)
  if (!el) {
    el = document.createElement(seletor.startsWith('link') ? 'link' : 'meta')
    const [, chave, nome] = seletor.match(/\[(\w+)="(.+)"\]/)!
    el.setAttribute(chave, nome)
    document.head.appendChild(el)
  }
  el.setAttribute(atributo, valor)
}

// Os robôs do Google executam JavaScript, então título/meta definidos aqui são indexados.
export default function Seo({ titulo, descricao, caminho, imagem, jsonLd }: Props) {
  const url = SITE_URL + caminho
  const foto = imagem || `${SITE_URL}/og-imagem.jpg`
  const dados = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    document.title = titulo
    definirMeta('meta[name="description"]', 'content', descricao)
    definirMeta('link[rel="canonical"]', 'href', url)
    definirMeta('meta[property="og:title"]', 'content', titulo)
    definirMeta('meta[property="og:description"]', 'content', descricao)
    definirMeta('meta[property="og:url"]', 'content', url)
    definirMeta('meta[property="og:image"]', 'content', foto)
    definirMeta('meta[name="twitter:title"]', 'content', titulo)
    definirMeta('meta[name="twitter:description"]', 'content', descricao)
    definirMeta('meta[name="twitter:image"]', 'content', foto)

    if (!dados) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.textContent = dados
    document.head.appendChild(script)
    return () => script.remove()
  }, [titulo, descricao, url, foto, dados])

  return null
}
