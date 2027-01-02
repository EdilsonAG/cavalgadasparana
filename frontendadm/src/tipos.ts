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
  fotos: string[] // galeria do carrossel, além da foto de capa
  adicionais: Adicional[]
  descricaoIngresso: string | null
}

// Item extra vendido com a cavalgada (almoço, bebida...). Sem id = ainda não salvo.
export type Adicional = {
  id?: number
  descricao?: string | null
  nome: string
  preco: number
  limite: number | null // null = sem limite
}

export type StatusPedido = 'PENDENTE' | 'PAGO' | 'RETIRADO' | 'CANCELADO'

export type Pedido = {
  id: number
  codigo: string
  eventoTitulo: string
  nome: string
  cpf: string | null // opcional
  email: string | null // opcional
  telefone: string
  endereco: string | null // opcional
  ingressos: number
  precoIngresso: number
  total: number
  metodo: string
  status: StatusPedido
  criadoEm: string
  itens: { nome: string; preco: number; quantidade: number }[]
}

export type EventoDados = Omit<Evento, 'id'>

export type Site = {
  destaqueFoto: string
  destaqueTexto: string
  whatsapp: string
  email: string
  instagram: string
  numeros: { numero: string; rotulo: string }[]
}

export type Log = {
  id: number
  criadoEm: string
  usuario: string
  acao: 'CRIOU' | 'EDITOU' | 'EXCLUIU'
  entidade: string
  entidadeId: number | null
  descricao: string
}
