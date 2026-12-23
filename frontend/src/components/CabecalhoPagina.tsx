// Faixa com foto, degradê embaixo e título creme: o "hero menor" das páginas internas.
// Sem foto, a faixa fica com o fundo marrom (usado em carregando/erro).
type Props = { foto: string; titulo: string; subtitulo?: string }

export default function CabecalhoPagina({ foto, titulo, subtitulo }: Props) {
  return (
    <section className="faixa-foto">
      {foto && <img src={foto} alt="" className="hero-foto" loading="lazy" />}
      <div className="conteudo hero-texto">
        <h1>{titulo}</h1>
        {subtitulo && <p>{subtitulo}</p>}
      </div>
    </section>
  )
}
