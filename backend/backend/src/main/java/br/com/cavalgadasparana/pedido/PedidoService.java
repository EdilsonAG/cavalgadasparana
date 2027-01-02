package br.com.cavalgadasparana.pedido;

import br.com.cavalgadasparana.evento.Adicional;
import br.com.cavalgadasparana.evento.Evento;
import br.com.cavalgadasparana.evento.EventoRepository;
import br.com.cavalgadasparana.pagamento.MetodoDePagamento;
import br.com.cavalgadasparana.pagamento.ResultadoPagamento;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PedidoService {

	// Sem 0/O/1/I para a pessoa não errar ao ditar o código.
	private static final String LETRAS_DO_CODIGO = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

	private final PedidoRepository pedidoRepository;
	private final EventoRepository eventoRepository;
	private final List<MetodoDePagamento> metodos;
	private final SecureRandom sorteio = new SecureRandom();

	// O Spring entrega aqui todas as classes que implementam MetodoDePagamento.
	public PedidoService(PedidoRepository pedidoRepository, EventoRepository eventoRepository,
			List<MetodoDePagamento> metodos) {
		this.pedidoRepository = pedidoRepository;
		this.eventoRepository = eventoRepository;
		this.metodos = metodos;
	}

	public List<MetodoDePagamento> metodosAtivos() {
		return metodos.stream().filter(MetodoDePagamento::ativo).toList();
	}

	// Quanto de cada adicional já foi pedido no evento (id -> quantidade).
	public Map<Long, Long> adicionaisVendidos(Long eventoId) {
		Map<Long, Long> vendidos = new HashMap<>();
		for (Object[] linha : pedidoRepository.adicionaisVendidos(eventoId)) {
			vendidos.put((Long) linha[0], ((Number) linha[1]).longValue());
		}
		return vendidos;
	}

	public Pedido.Status status(String codigo) {
		return pedidoRepository.findByCodigo(codigo)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido não encontrado."))
				.getStatus();
	}

	public record Criado(Pedido pedido, ResultadoPagamento pagamento) {
	}

	@Transactional
	public Criado criar(Long eventoId, PedidoDados dados) {
		// Trava o evento: dois pedidos ao mesmo tempo não passam do limite de vagas.
		Evento evento = eventoRepository.buscarParaPedido(eventoId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cavalgada não encontrada."));
		if (evento.getStatus() != Evento.Status.ABERTO) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Esta cavalgada não está aberta para pedidos.");
		}
		MetodoDePagamento metodo = metodosAtivos().stream()
				.filter(m -> m.codigo().equals(dados.metodo())).findFirst()
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Forma de pagamento indisponível."));

		// CPF, e-mail e endereço são opcionais: vazio vira null. Se o CPF veio, precisa ter 11 números.
		String cpf = vazioParaNulo(dados.cpf() == null ? null : dados.cpf().replaceAll("\\D", ""));
		if (cpf != null && cpf.length() != 11) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "CPF inválido: informe os 11 números ou deixe em branco.");
		}
		String telefone = dados.telefone().replaceAll("\\D", "");
		if (telefone.length() < 10 || telefone.length() > 13) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Telefone inválido: informe com DDD.");
		}

		if (pedidoRepository.ingressosVendidos(eventoId) + dados.ingressos() > evento.getVagas()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Não há vagas suficientes para essa quantidade.");
		}

		Pedido pedido = new Pedido(novoCodigo(), eventoId, dados.nome(), cpf, vazioParaNulo(dados.email()), telefone,
				vazioParaNulo(dados.endereco()), dados.ingressos(), evento.getPreco(), metodo.codigo());

		Map<Long, Long> vendidos = adicionaisVendidos(eventoId);
		Set<Long> repetidos = new HashSet<>();
		for (PedidoDados.Item item : dados.adicionais() == null ? List.<PedidoDados.Item>of() : dados.adicionais()) {
			Adicional adicional = evento.getAdicionais().stream()
					.filter(a -> a.getId().equals(item.adicionalId())).findFirst()
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adicional não encontrado."));
			if (!repetidos.add(adicional.getId())) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adicional repetido no pedido.");
			}
			long restantes = adicional.getLimite() == null ? Long.MAX_VALUE
					: adicional.getLimite() - vendidos.getOrDefault(adicional.getId(), 0L);
			if (item.quantidade() > restantes) {
				throw new ResponseStatusException(HttpStatus.CONFLICT,
						"Só restam " + Math.max(restantes, 0) + " de \"" + adicional.getNome() + "\".");
			}
			pedido.adicionarItem(adicional.getId(), adicional.getNome(), adicional.getPreco(), item.quantidade());
		}

		pedidoRepository.save(pedido);
		return new Criado(pedido, metodo.iniciar(pedido, evento));
	}

	private String vazioParaNulo(String texto) {
		return texto == null || texto.isBlank() ? null : texto.trim();
	}

	private String novoCodigo() {
		String codigo;
		do {
			StringBuilder texto = new StringBuilder();
			for (int i = 0; i < 6; i++) {
				texto.append(LETRAS_DO_CODIGO.charAt(sorteio.nextInt(LETRAS_DO_CODIGO.length())));
			}
			codigo = texto.toString();
		} while (pedidoRepository.existsByCodigo(codigo));
		return codigo;
	}
}
