import { useEffect, useState } from 'react'
import type { Evento, Site } from '../types'

// O conteúdo do site é buscado uma vez só e compartilhado por todos os componentes.
let promessaDoSite: Promise<Site> | null = null

// Devolve null enquanto carrega (ou se a API falhar); quem usa não mostra o bloco nesse caso.
export function useSite(): Site | null {
  const [site, setSite] = useState<Site | null>(null)

  useEffect(() => {
    promessaDoSite ??= fetch('/api/site').then((resposta) => {
      if (!resposta.ok) throw new Error()
      return resposta.json()
    })
    promessaDoSite.then(setSite).catch(() => { promessaDoSite = null })
  }, [])

  return site
}

export async function listarEventos(): Promise<Evento[]> {
  const resposta = await fetch('/api/eventos')
  if (!resposta.ok) throw new Error('Não foi possível carregar as cavalgadas.')
  return resposta.json()
}

export async function buscarEvento(id: string): Promise<Evento> {
  const resposta = await fetch(`/api/eventos/${id}`)
  if (resposta.status === 404) throw new Error('Cavalgada não encontrada.')
  if (!resposta.ok) throw new Error('Não foi possível carregar a cavalgada.')
  return resposta.json()
}
