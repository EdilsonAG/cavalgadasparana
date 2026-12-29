import { useSite } from '../services/api'

export default function Rodape() {
  const site = useSite()

  return (
    <footer className="rodape" id="contato">
      <div className="conteudo">
        <div className="rodape-grade">
          <h2>Bora cavalgar?<br />Chama a gente.</h2>
          {site && (
            <>
              <div>
                <p className="rodape-rotulo">Contato</p>
                <ul>
                  <li><a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a></li>
                  {site.email && <li><a href={`mailto:${site.email}`}>{site.email}</a></li>}
                </ul>
              </div>
              {site.instagram && (
                <div>
                  <p className="rodape-rotulo">Redes</p>
                  <ul>
                    <li>Instagram {site.instagram}</li>
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
        <p className="rodape-fim">© {new Date().getFullYear()} Cavalgadas Paraná</p>
      </div>
    </footer>
  )
}
