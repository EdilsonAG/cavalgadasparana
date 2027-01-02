import { useEffect, useState } from 'react'
import type { Evento, MetodoPagamento, PedidoCriado, PedidoDados, Site } from '../types'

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

export async function listarMetodos(): Promise<MetodoPagamento[]> {
  const resposta = await fetch('/api/pagamentos')
  if (!resposta.ok) throw new Error()
  return resposta.json()
}

// Mostra a mensagem que o backend mandar (ex.: "Só restam 3 de Almoço.").
export async function criarPedido(eventoId: number, dados: PedidoDados): Promise<PedidoCriado> {
  const resposta = await fetch(`/api/eventos/${eventoId}/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  })
  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => null)
    const mensagem: string = corpo?.message ?? ''
    // Erros de validação do Spring vêm em inglês e longos; nesses casos usamos um texto nosso.
    const legivel = mensagem && !mensagem.startsWith('Validation failed') && !mensagem.includes('JSON parse')
    throw new Error(legivel ? mensagem : 'Confira os campos do formulário e tente de novo.')
  }
  return resposta.json()
}

export async function buscarStatusPedido(codigo: string): Promise<string> {
  const resposta = await fetch(`/api/pedidos/${codigo}/status`)
  if (!resposta.ok) throw new Error()
  return (await resposta.json()).status
}

export async function buscarEvento(id: string): Promise<Evento> {
  const resposta = await fetch(`/api/eventos/${id}`)
  if (resposta.status === 404) throw new Error('Cavalgada não encontrada.')
  if (!resposta.ok) throw new Error('Não foi possível carregar a cavalgada.')
  return resposta.json()
}
