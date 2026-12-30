export type Site = {
  destaqueFoto: string
  destaqueTexto: string
  whatsapp: string
  email: string // vazio = não mostrar
  instagram: string // vazio = não mostrar
  numeros: { numero: string; rotulo: string }[]
}

export type StatusEvento = 'ABERTO' | 'ESGOTADO' | 'ENCERRADO'

export type Evento = {
  id: number
  titulo: string
  descricao: string
  data: string // 2027-01-17
  horario: string // 07:00:00
  local: string
  cidade: string
  preco: number
  vagas: number
  imagemUrl: string | null
  status: StatusEvento
  fotos?: string[] // galeria do carrossel, além da foto de capa
}
