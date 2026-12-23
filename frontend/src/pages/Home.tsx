import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CartaoEvento from '../components/CartaoEvento'
import { listarEventos } from '../services/api'
import { WHATSAPP_NUMERO } from '../config'
import type { Evento } from '../types'

// Imagens de exemplo; troque pelas fotos reais.
// heroCelular deveria ser uma foto vertical; por enquanto é um recorte vertical da mesma foto
// (o enquadramento no celular se ajusta em --hero-posicao, no estilos.css).
const imagens = {
  heroCelular: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=900&h=1500&fit=crop',
  heroDesktop: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=1600',
}

const fotos = [
  'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=900',
  'https://images.unsplash.com/photo-1534773728080-33d31da27ae5?w=900',
  'https://images.unsplash.com/photo-1598974357801-cbca100e65d3?w=900',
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
      <section className="hero">
        <picture>
          <source media="(max-width: 768px)" srcSet={imagens.heroCelular} />
          <img src={imagens.heroDesktop} alt="Cavaleiros em trilha no interior do Paraná" className="hero-foto" />
        </picture>
        <div className="conteudo hero-texto aparecer">
          <h1>Cavalgadas pelo interior do Paraná.</h1>
          <p>Saída cedo, café tropeiro no pouso e prosa boa na volta. Cavalo manso para quem nunca montou.</p>
          <div className="hero-botoes">
            <Link to="/agenda" className="botao botao-laranja">Próximas datas</Link>
            <a href={`https://wa.me/${WHATSAPP_NUMERO}`} className="botao botao-borda" target="_blank" rel="noreferrer">
              Fale no WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="conteudo secao aparecer">
        <div className="bento">
          <div className="bento-grande">
            <img src={fotos[1]} alt="Cavalo manso no campo" loading="lazy" />
            <p>Cavalo manso para quem nunca montou</p>
          </div>
          <div className="bento-bloco"><p className="numero">+40</p><p className="numero-nome">cavalgadas</p></div>
          <div className="bento-bloco"><p className="numero">12</p><p className="numero-nome">cidades</p></div>
          <div className="bento-bloco"><p className="numero">+1.500</p><p className="numero-nome">cavaleiros</p></div>
        </div>
      </section>

      <section className="conteudo secao aparecer">
        <div className="secao-titulo">
          <h2>Próximas cavalgadas</h2>
          <Link to="/agenda" className="link-seta">Ver tudo</Link>
        </div>
        {erro && <p className="erro">{erro}</p>}
        {!erro && eventos.length === 0 && <p className="aviso">Nenhuma cavalgada marcada por enquanto.</p>}
        <div className="grade carrossel">
          {eventos.map((evento) => (
            <CartaoEvento key={evento.id} evento={evento} />
          ))}
        </div>
      </section>

      <div className="faixa-alt">
        <section className="conteudo secao sobre aparecer" id="sobre">
          <div>
            <h2>Gente do campo, estrada de terra.</h2>
            <p>
              A gente cavalga pelas serras, campos e fazendas do Paraná. Cada saída tem guia que conhece o
              caminho, cavalo bem tratado e parada para o café tropeiro.
            </p>
            <p>Quem nunca montou vem sem medo. Quem já é do ramo também é bem-vindo.</p>
          </div>
          <div className="sobre-fotos">
            <img src={fotos[1]} alt="Cavalo no campo" className="foto-grande" loading="lazy" />
            <img src={fotos[2]} alt="Cavaleiro na estrada" className="foto-pequena" loading="lazy" />
          </div>
        </section>
      </div>

      <section className="conteudo secao aparecer">
        <div className="secao-titulo">
          <h2>Pelo caminho</h2>
        </div>
        <div className="galeria carrossel">
          {fotos.map((foto) => (
            <img key={foto} src={foto} alt="Cavalgada no Paraná" loading="lazy" />
          ))}
        </div>
      </section>

      <section className="chamada">
        <img src={fotos[2]} alt="" className="hero-foto" loading="lazy" />
        <div className="conteudo hero-texto aparecer">
          <h2>Bora pro mato?</h2>
          <a href={`https://wa.me/${WHATSAPP_NUMERO}`} className="botao botao-laranja" target="_blank" rel="noreferrer">
            Chamar no WhatsApp
          </a>
        </div>
      </section>
    </>
  )
}
