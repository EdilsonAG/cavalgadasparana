package br.com.cavalgadasparana.pagamento;

import br.com.cavalgadasparana.pedido.Pedido;
import br.com.cavalgadasparana.pedido.PedidoRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

// O AbacatePay chama aqui quando um Pix é pago.
@RestController
public class AbacatePayWebhook {

	private static final Logger log = LoggerFactory.getLogger(AbacatePayWebhook.class);

	private final PedidoRepository pedidoRepository;
	private final String segredo;

	// Só os campos do aviso que usamos.
	record Aviso(String event, Dados data) {}
	record Dados(Cobranca transparent) {}
	record Cobranca(String externalId) {}

	public AbacatePayWebhook(PedidoRepository pedidoRepository,
			@Value("${abacatepay.webhook-secret}") String segredo) {
		this.pedidoRepository = pedidoRepository;
		this.segredo = segredo;
	}

	@PostMapping("/api/webhooks/abacatepay")
	@Transactional
	public void receber(@RequestParam("webhookSecret") List<String> recebido, @RequestBody Aviso aviso) {
		// A URL é pública: sem o segredo, qualquer um marcaria pedidos como pagos.
		if (segredo.isBlank() || !recebido.contains(segredo)) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
		}
		log.info("Webhook do AbacatePay: {}", aviso);
		if (!"transparent.completed".equals(aviso.event()) || aviso.data() == null || aviso.data().transparent() == null) {
			return;
		}
		String codigo = aviso.data().transparent().externalId(); // o código do pedido, enviado ao criar o Pix
		pedidoRepository.findByCodigo(codigo)
				.filter(pedido -> pedido.getStatus() == Pedido.Status.PENDENTE)
				.ifPresent(pedido -> pedido.mudarStatus(Pedido.Status.PAGO));
	}
}
