import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CartaoEvento from '../components/CartaoEvento'
import Seo from '../components/Seo'
import { listarEventos, useSite } from '../services/api'
import type { Evento } from '../types'

// Imagens de exemplo; troque pelas fotos reais.
// heroCelular é um recorte vertical da foto do cavalo pastando; o enquadramento no celular
// se ajusta em --hero-posicao, no estilos.css.
const imagens = {
  heroCelular: 'https://images.unsplash.com/photo-1534773728080-33d31da27ae5?w=900&h=1500&fit=crop',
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
  const site = useSite()
  const linkWhatsapp = site ? `https://wa.me/${site.whatsapp}` : '#'

  useEffect(() => {
    listarEventos()
      .then((lista) => setEventos(lista.slice(0, 3)))
      .catch((e: Error) => setErro(e.message))
  }, [])

  return (
    <>
      <Seo
        titulo="Cavalgadas no Paraná: agenda, ingressos e próximas datas | Cavalgadas Paraná"
        descricao="Cavalgadas no Paraná: veja a agenda com datas, cidades e preços e garanta sua vaga. Passeios a cavalo com guia, café tropeiro e cavalo manso para iniciantes."
        caminho="/"
      />
      <section className="hero">
        <picture>
          <source media="(max-width: 768px)" srcSet={imagens.heroCelular} />
          <img src={imagens.heroDesktop} alt="Cavalgada no Paraná: cavaleiros em trilha pelo interior" className="hero-foto" />
        </picture>
        <div className="conteudo hero-texto aparecer">
          <h1>Cavalgadas no Paraná</h1>
          <p>Agenda de cavalgadas pelo interior do Paraná: saída cedo, café tropeiro no pouso e prosa boa na volta. Cavalo manso para quem nunca montou.</p>
          <div className="hero-botoes">
            <Link to="/agenda" className="botao botao-laranja">Próximas datas</Link>
            {site && (
              <a href={linkWhatsapp} className="botao botao-borda" target="_blank" rel="noreferrer">
                Fale no WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {site && (
        <section className="conteudo secao aparecer">
          <div className="bento">
            <div className="bento-grande">
              {site.destaqueFoto && <img src={site.destaqueFoto} alt="" loading="lazy" />}
              <p>{site.destaqueTexto}</p>
            </div>
            {site.numeros.map((bloco) => (
              <div className="bento-bloco" key={bloco.numero + bloco.rotulo}>
                <p className="numero">{bloco.numero}</p>
                <p className="numero-nome">{bloco.rotulo}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="conteudo secao aparecer">
        <div className="secao-titulo">
          <h2>Próximas cavalgadas no Paraná</h2>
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
            <h2>Cavalgadas no Paraná com gente do campo</h2>
            <p>
              A Cavalgadas Paraná organiza cavalgadas pelas serras, campos e fazendas do Paraná. Cada saída
              tem guia que conhece o caminho, cavalo bem tratado e parada para o café tropeiro.
            </p>
            <p>Quem nunca montou vem sem medo. Quem já é do ramo também é bem-vindo.</p>
            <p>
              Veja a <Link to="/agenda">agenda de cavalgadas no Paraná</Link>, escolha a cidade e a data e
              reserve sua vaga.
            </p>
          </div>
          <div className="sobre-fotos">
            <img src={fotos[1]} alt="Cavalo no campo durante cavalgada no Paraná" className="foto-grande" loading="lazy" />
            <img src={fotos[2]} alt="Cavaleiro na estrada de terra em cavalgada no Paraná" className="foto-pequena" loading="lazy" />
          </div>
        </section>
      </div>

      <section className="conteudo secao galeria-secao aparecer">
        <div className="secao-titulo">
          <h2>Fotos das cavalgadas no Paraná</h2>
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
          {site && (
            <a href={linkWhatsapp} className="botao botao-laranja" target="_blank" rel="noreferrer">
              Chamar no WhatsApp
            </a>
          )}
        </div>
      </section>
    </>
  )
}
