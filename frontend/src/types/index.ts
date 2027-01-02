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
  adicionais?: Adicional[] // almoço, bebida...; vazio = não mostra nada
  descricaoIngresso?: string | null
}

export type Adicional = {
  id: number
  descricao?: string | null
  nome: string
  preco: number
  limite: number | null
  restantes: number | null // null = sem limite
}

export type MetodoPagamento = { codigo: string; nome: string }

export type PedidoDados = {
  nome: string
  cpf: string
  email: string
  telefone: string
  endereco: string
  ingressos: number
  metodo: string
  adicionais: { adicionalId: number; quantidade: number }[]
}

export type PedidoCriado = {
  codigo: string
  total: number
  pagamento: { tipo: string; url: string; copiaECola: string | null; id: string | null }
}
