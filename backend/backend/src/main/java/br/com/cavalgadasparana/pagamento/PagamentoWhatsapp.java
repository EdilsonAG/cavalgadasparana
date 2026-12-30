package br.com.cavalgadasparana.pagamento;

import br.com.cavalgadasparana.evento.Evento;
import br.com.cavalgadasparana.pedido.Pedido;
import br.com.cavalgadasparana.site.SiteConfig;
import br.com.cavalgadasparana.site.SiteConfigRepository;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.springframework.stereotype.Component;

// Não cobra nada: abre uma conversa no WhatsApp com o resumo do pedido para combinar o pagamento.
@Component
public class PagamentoWhatsapp implements MetodoDePagamento {

	private final SiteConfigRepository siteConfigRepository;

	public PagamentoWhatsapp(SiteConfigRepository siteConfigRepository) {
		this.siteConfigRepository = siteConfigRepository;
	}

	@Override
	public String codigo() { return "WHATSAPP"; }

	@Override
	public String nome() { return "Combinar pelo WhatsApp"; }

	@Override
	public boolean ativo() { return true; }

	@Override
	public ResultadoPagamento iniciar(Pedido pedido, Evento evento) {
		String numero = siteConfigRepository.findById("whatsapp").map(SiteConfig::getValor).orElse("");
		StringBuilder texto = new StringBuilder();
		texto.append("Olá! Fiz o pedido ").append(pedido.getCodigo())
				.append(" para a cavalgada ").append(evento.getTitulo()).append(" (").append(evento.getData()).append(").\n");
		texto.append("Nome: ").append(pedido.getNome()).append("\n");
		texto.append("Ingressos: ").append(pedido.getIngressos()).append("\n");
		pedido.getItens().forEach(i -> texto.append(i.getQuantidade()).append("x ").append(i.getNome()).append("\n"));
		texto.append("Total: R$ ").append(pedido.getTotal()).append("\n");
		texto.append("Quero combinar o pagamento.");
		return ResultadoPagamento.abrirLink("https://wa.me/" + numero + "?text="
				+ URLEncoder.encode(texto.toString(), StandardCharsets.UTF_8).replace("+", "%20"));
	}
}
