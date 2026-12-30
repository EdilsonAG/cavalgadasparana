package br.com.cavalgadasparana.site;

import br.com.cavalgadasparana.evento.EventoRepository;
import java.time.LocalDate;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// Mapa do site para o Google: as páginas fixas + uma linha por cavalgada que ainda vai acontecer.
// O Traefik manda /sitemap.xml para cá (ver docker-compose.yml).
@RestController
public class SitemapController {

	// Mesmo endereço de SITE_URL no frontend (config.ts).
	private static final String SITE_URL = "https://cavalgadasparana.com.br";

	private final EventoRepository eventoRepository;

	public SitemapController(EventoRepository eventoRepository) {
		this.eventoRepository = eventoRepository;
	}

	@GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
	public String sitemap() {
		StringBuilder xml = new StringBuilder();
		xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
		xml.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");
		adicionar(xml, "/", "weekly", "1.0");
		adicionar(xml, "/agenda", "daily", "0.9");
		eventoRepository.findByDataGreaterThanEqualOrderByOrdemAscDataAscHorarioAsc(LocalDate.now())
				.forEach(evento -> adicionar(xml, "/agenda/" + evento.getId(), "weekly", "0.8"));
		xml.append("</urlset>\n");
		return xml.toString();
	}

	private void adicionar(StringBuilder xml, String caminho, String frequencia, String prioridade) {
		xml.append("  <url><loc>").append(SITE_URL).append(caminho).append("</loc>")
				.append("<changefreq>").append(frequencia).append("</changefreq>")
				.append("<priority>").append(prioridade).append("</priority></url>\n");
	}
}
