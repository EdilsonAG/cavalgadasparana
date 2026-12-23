import { EMAIL_CONTATO, INSTAGRAM, WHATSAPP_NUMERO } from '../config'

export default function Rodape() {
  return (
    <footer className="rodape" id="contato">
      <div className="conteudo">
        <div className="rodape-grade">
          <h2>Bora cavalgar?<br />Chama a gente.</h2>
          <div>
            <p className="rodape-rotulo">Contato</p>
            <ul>
              <li><a href={`https://wa.me/${WHATSAPP_NUMERO}`} target="_blank" rel="noreferrer">WhatsApp</a></li>
              <li><a href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a></li>
            </ul>
          </div>
          <div>
            <p className="rodape-rotulo">Redes</p>
            <ul>
              <li>Instagram {INSTAGRAM}</li>
            </ul>
          </div>
        </div>
        <p className="rodape-fim">© {new Date().getFullYear()} Cavalgadas Paraná</p>
      </div>
    </footer>
  )
}
