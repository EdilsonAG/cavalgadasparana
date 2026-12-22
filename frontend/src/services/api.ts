import type { Evento } from '../types'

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
