package br.com.cavalgadasparana.pagamento;

import br.com.cavalgadasparana.evento.Evento;
import br.com.cavalgadasparana.pedido.Pedido;
import br.com.cavalgadasparana.site.SiteConfigRepository;
import java.math.BigDecimal;
import org.springframework.stereotype.Component;

// Para quem compra é um Pix só; o provedor é escolhido pelo total do pedido, por causa das taxas.
@Component
public class PagamentoPix implements MetodoDePagamento {

	private final SiteConfigRepository siteConfigRepository;
	private final PixAbacatePay abacatePay;
	private final PixMercadoPago mercadoPago;

	public PagamentoPix(SiteConfigRepository siteConfigRepository, PixAbacatePay abacatePay,
			PixMercadoPago mercadoPago) {
		this.siteConfigRepository = siteConfigRepository;
		this.abacatePay = abacatePay;
		this.mercadoPago = mercadoPago;
	}

	@Override
	public String codigo() { return "PIX"; }

	@Override
	public String nome() { return "Pix"; }

	// TODO: ligar quando as duas APIs estiverem integradas.
	@Override
	public boolean ativo() { return false; }

	@Override
	public ResultadoPagamento iniciar(Pedido pedido, Evento evento) {
		// Valor na tabela site_config: a partir dele (inclusive) vai para o AbacatePay.
		BigDecimal valorMinimo = new BigDecimal(
				siteConfigRepository.findById("pix_valor_abacatepay").orElseThrow().getValor());
		if (pedido.getTotal().compareTo(valorMinimo) >= 0) {
			return abacatePay.cobrar(pedido, evento);
		}
		return mercadoPago.cobrar(pedido, evento);
	}
}
