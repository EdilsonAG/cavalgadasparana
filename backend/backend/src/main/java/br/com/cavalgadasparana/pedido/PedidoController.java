package br.com.cavalgadasparana.pedido;

import br.com.cavalgadasparana.pagamento.ResultadoPagamento;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

// Parte pública: o site lista as formas de pagamento e cria o pedido.
@RestController
public class PedidoController {

	private final PedidoService pedidoService;

	public PedidoController(PedidoService pedidoService) {
		this.pedidoService = pedidoService;
	}

	public record MetodoResposta(String codigo, String nome) {
	}

	public record PedidoCriado(String codigo, BigDecimal total, ResultadoPagamento pagamento) {
	}

	// Devolve a nossa mensagem (ex.: "Só restam 3 de Almoço.") para o site mostrar à pessoa.
	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<Map<String, String>> recusado(ResponseStatusException e) {
		return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", String.valueOf(e.getReason())));
	}

	@GetMapping("/api/pagamentos")
	public List<MetodoResposta> metodos() {
		return pedidoService.metodosAtivos().stream().map(m -> new MetodoResposta(m.codigo(), m.nome())).toList();
	}

	// O site consulta enquanto o Pix não é pago. Devolve só o status, nenhum dado de quem comprou.
	@GetMapping("/api/pedidos/{codigo}/status")
	public Map<String, Pedido.Status> status(@PathVariable String codigo) {
		return Map.of("status", pedidoService.status(codigo));
	}

	@PostMapping("/api/eventos/{id}/pedidos")
	@ResponseStatus(HttpStatus.CREATED)
	public PedidoCriado criar(@PathVariable Long id, @Valid @RequestBody PedidoDados dados) {
		PedidoService.Criado criado = pedidoService.criar(id, dados);
		return new PedidoCriado(criado.pedido().getCodigo(), criado.pedido().getTotal(), criado.pagamento());
	}
}
