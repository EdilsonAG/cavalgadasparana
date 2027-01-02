package br.com.cavalgadasparana.pedido;

import br.com.cavalgadasparana.adm.LogAlteracao;
import br.com.cavalgadasparana.adm.LogAlteracaoRepository;
import br.com.cavalgadasparana.evento.Evento;
import br.com.cavalgadasparana.evento.EventoRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

// Parte do adm: ver os pedidos (com os dados de quem comprou) e mudar o andamento.
@RestController
@RequestMapping("/api/admin/pedidos")
public class PedidoAdmController {

	private final PedidoRepository pedidoRepository;
	private final EventoRepository eventoRepository;
	private final LogAlteracaoRepository logRepository;

	public PedidoAdmController(PedidoRepository pedidoRepository, EventoRepository eventoRepository,
			LogAlteracaoRepository logRepository) {
		this.pedidoRepository = pedidoRepository;
		this.eventoRepository = eventoRepository;
		this.logRepository = logRepository;
	}

	public record ItemResposta(String nome, BigDecimal preco, Integer quantidade) {
	}

	public record PedidoResposta(Long id, String codigo, Long eventoId, String eventoTitulo, String nome, String cpf,
			String email, String telefone, String endereco, Integer ingressos, BigDecimal precoIngresso,
			BigDecimal total, String metodo, Pedido.Status status, Instant criadoEm, List<ItemResposta> itens) {
	}

	public record StatusDados(@NotNull Pedido.Status status) {
	}

	@GetMapping
	@Transactional(readOnly = true)
	public List<PedidoResposta> listar() {
		List<Pedido> pedidos = pedidoRepository.findAllByOrderByCriadoEmDesc();
		Map<Long, Evento> eventos = eventoRepository
				.findAllById(pedidos.stream().map(Pedido::getEventoId).distinct().toList()).stream()
				.collect(Collectors.toMap(Evento::getId, Function.identity()));
		return pedidos.stream().map(p -> resposta(p, eventos.get(p.getEventoId()))).toList();
	}

	@PutMapping("/{id}/status")
	@Transactional
	public PedidoResposta mudarStatus(@PathVariable Long id, @Valid @RequestBody StatusDados dados,
			@AuthenticationPrincipal Jwt token, HttpServletRequest requisicao) {
		Pedido pedido = pedidoRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido não encontrado"));
		Pedido.Status antes = pedido.getStatus();
		// Só o admin cancela um pedido ou mexe em um que já foi cancelado.
		if (!requisicao.isUserInRole("admin")
				&& (antes == Pedido.Status.CANCELADO || dados.status() == Pedido.Status.CANCELADO)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Só o administrador pode cancelar pedidos.");
		}
		pedido.mudarStatus(dados.status());
		String nome = token.getClaimAsString("preferred_username");
		logRepository.save(new LogAlteracao(nome != null ? nome : token.getSubject(), "EDITOU", "pedido", pedido.getId(),
				"Pedido " + pedido.getCodigo() + ": " + antes + " → " + dados.status()));
		return resposta(pedido, eventoRepository.findById(pedido.getEventoId()).orElse(null));
	}

	private PedidoResposta resposta(Pedido p, Evento evento) {
		return new PedidoResposta(p.getId(), p.getCodigo(), p.getEventoId(), evento == null ? "" : evento.getTitulo(),
				p.getNome(), p.getCpf(), p.getEmail(), p.getTelefone(), p.getEndereco(), p.getIngressos(),
				p.getPrecoIngresso(), p.getTotal(), p.getMetodo(), p.getStatus(), p.getCriadoEm(),
				p.getItens().stream().map(i -> new ItemResposta(i.getNome(), i.getPreco(), i.getQuantidade())).toList());
	}
}
