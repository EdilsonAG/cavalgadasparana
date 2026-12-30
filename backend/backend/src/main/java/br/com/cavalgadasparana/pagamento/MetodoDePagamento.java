package br.com.cavalgadasparana.pagamento;

import br.com.cavalgadasparana.evento.Evento;
import br.com.cavalgadasparana.pedido.Pedido;

// Uma forma de pagar o pedido. Para criar uma nova (AbacatePay, Stripe...), basta uma classe
// @Component que implemente esta interface: ela aparece sozinha no site quando ativo() for true.
public interface MetodoDePagamento {

	// Identificador salvo no pedido e enviado pelo site (ex.: "WHATSAPP").
	String codigo();

	// Nome mostrado para a pessoa na hora de escolher.
	String nome();

	// Desligado = não aparece no site e é recusado se alguém tentar usar.
	boolean ativo();

	// Chamado logo depois de o pedido ser salvo. Diz ao site o que fazer em seguida.
	ResultadoPagamento iniciar(Pedido pedido, Evento evento);
}
