package br.com.cavalgadasparana.pagamento;

import br.com.cavalgadasparana.evento.Evento;
import br.com.cavalgadasparana.pedido.Pedido;
import java.time.Duration;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class PixAbacatePay {

	private final RestClient api;

	// Só os campos da resposta que usamos.
	record Resposta(Cobranca data) {}
	record Cobranca(String id, String brCode,String brCodeBase64) {}

	public PixAbacatePay(@Value("${abacatepay.token}") String token) {
		// Com tempo limite: o pedido trava o evento enquanto espera a resposta.
		var tempos = new SimpleClientHttpRequestFactory();
		tempos.setConnectTimeout(Duration.ofSeconds(5));
		tempos.setReadTimeout(Duration.ofSeconds(10));
		this.api = RestClient.builder()
				.requestFactory(tempos)
				.baseUrl("https://api.abacatepay.com/v2")
				.defaultHeader("Authorization", "Bearer " + token)
				.build();
	}

	public ResultadoPagamento cobrar(Pedido pedido, Evento evento) {
		Map<String, Object> corpo = Map.of(
				"method", "PIX",
				"data", Map.of(
						"amount", pedido.getTotal().movePointRight(2).intValueExact(), // em centavos
						"expiresIn", 1800, // 30 minutos, em segundos
						"description", "Pedido " + pedido.getCodigo(),
						"externalId", pedido.getCodigo()));
		try {
			Resposta resposta = api.post().uri("/transparents/create").body(corpo).retrieve().body(Resposta.class);
			return ResultadoPagamento.pix(resposta.data().brCodeBase64(), resposta.data().brCode(), resposta.data().id());
		} catch (RestClientException e) {
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível gerar o Pix. Tente de novo.", e);
		}
	}
}
