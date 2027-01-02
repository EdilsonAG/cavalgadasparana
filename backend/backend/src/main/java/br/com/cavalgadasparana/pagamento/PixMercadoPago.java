package br.com.cavalgadasparana.pagamento;

import br.com.cavalgadasparana.evento.Evento;
import br.com.cavalgadasparana.pedido.Pedido;
import org.springframework.stereotype.Component;

@Component
public class PixMercadoPago {

	public ResultadoPagamento cobrar(Pedido pedido, Evento evento) {
		// TODO: chamar a API do Mercado Pago.
		throw new UnsupportedOperationException("Mercado Pago ainda não integrado.");
	}
}
