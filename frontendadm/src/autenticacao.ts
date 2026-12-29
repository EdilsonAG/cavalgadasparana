import Keycloak from 'keycloak-js'

export const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://auth.jarvis.localhost',
  realm: 'cavalgadas',
  clientId: 'cavalgas-adm',
})

// Envia uma foto e devolve o endereço dela. Em caso de erro, lança um Error com a mensagem para mostrar.
export async function enviarFoto(arquivo: File): Promise<string> {
  if (arquivo.size > 5 * 1024 * 1024) throw new Error('A foto passa de 5 MB. Escolha uma menor.')
  const corpo = new FormData()
  corpo.append('arquivo', arquivo)
  const resposta = await chamarApi('/api/admin/fotos', { method: 'POST', body: corpo }).catch(() => null)
  if (resposta?.status === 400) throw new Error('Formato não aceito. Envie PNG, JPG ou WEBP.')
  if (!resposta?.ok) throw new Error('Não foi possível enviar a foto.')
  return (await resposta.json()).url
}

// Chama o backend já com o token, renovando se estiver perto de vencer.
export async function chamarApi(caminho: string, opcoes: RequestInit = {}) {
  await keycloak.updateToken(30).catch(() => keycloak.login())
  const cabecalhos = new Headers(opcoes.headers)
  cabecalhos.set('Authorization', `Bearer ${keycloak.token}`)
  return fetch(caminho, { ...opcoes, headers: cabecalhos })
}
