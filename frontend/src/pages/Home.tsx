import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CartaoEvento from '../components/CartaoEvento'
import { listarEventos } from '../services/api'
import { EMAIL_CONTATO, INSTAGRAM, WHATSAPP_NUMERO } from '../config'
import type { Evento } from '../types'

// Imagens de exemplo; troque pelas fotos reais.
const fotos = [
  'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=600',
  'https://images.unsplash.com/photo-1534773728080-33d31da27ae5?w=600',
  'https://images.unsplash.com/photo-1598974357801-cbca100e65d3?w=600',
  'https://images.unsplash.com/photo-1511994298241-608e28f14fde?w=600',
  'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=600',
  'https://images.unsplash.com/photo-1566251037378-5e04e3becdd8?w=600',
]

export default function Home() {
  const [eventos, setEventos] = useState<Evento[]>([])
  const [erro, setErro] = useState('')

  useEffect(() => {
    listarEventos()
      .then((lista) => setEventos(lista.slice(0, 3)))
      .catch((e: Error) => setErro(e.message))
  }, [])

  return (
    <>
      <section className="destaque">
        <h1>Cavalgadas Paraná</h1>
        <p>Trilhas, campos e boa prosa: viva o Paraná a cavalo.</p>
        <Link to="/agenda" className="botao">Ver agenda</Link>
      </section>

      <section className="secao">
        <h2>Próximas cavalgadas</h2>
        {erro && <p className="erro">{erro}</p>}
        {!erro && eventos.length === 0 && <p>Nenhuma cavalgada marcada por enquanto.</p>}
        <div className="grade">
          {eventos.map((evento) => (
            <CartaoEvento key={evento.id} evento={evento} />
          ))}
        </div>
      </section>

      <section className="secao secao-clara" id="sobre">
        <h2>Sobre</h2>
        <p>
          A Cavalgadas Paraná organiza passeios a cavalo e cavalgadas pelas serras, campos e fazendas do
          estado. Cada saída tem guias experientes, cavalos mansos e um clima de festa: café tropeiro,
          churrasco e muita conversa na volta. Serve para quem nunca montou e para quem já é do ramo.
        </p>
      </section>

      <section className="secao">
        <h2>Galeria</h2>
        <div className="galeria">
          {fotos.map((foto) => (
            <img key={foto} src={foto} alt="Cavalgada no Paraná" loading="lazy" />
          ))}
        </div>
      </section>

      <section className="secao secao-clara" id="contato">
        <h2>Contato</h2>
        <p>📱 WhatsApp: <a href={`https://wa.me/${WHATSAPP_NUMERO}`}>{WHATSAPP_NUMERO}</a></p>
        <p>✉️ E-mail: <a href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a></p>
        <p>📷 Instagram: {INSTAGRAM}</p>
      </section>
    </>
  )
}
