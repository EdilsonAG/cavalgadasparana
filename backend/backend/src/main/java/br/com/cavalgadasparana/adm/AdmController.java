package br.com.cavalgadasparana.adm;

import br.com.cavalgadasparana.evento.Evento;
import br.com.cavalgadasparana.evento.EventoRepository;
import br.com.cavalgadasparana.evento.EventoResposta;
import br.com.cavalgadasparana.pedido.PedidoRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdmController {

	private final EventoRepository eventoRepository;
	private final LogAlteracaoRepository logRepository;

	private final PedidoRepository pedidoRepository;

	public AdmController(EventoRepository eventoRepository, LogAlteracaoRepository logRepository,
			PedidoRepository pedidoRepository) {
		this.eventoRepository = eventoRepository;
		this.logRepository = logRepository;
		this.pedidoRepository = pedidoRepository;
	}

	@GetMapping("/eu")
	public Map<String, Object> quemSouEu(@AuthenticationPrincipal Jwt token, HttpServletRequest requisicao) {
		return Map.of("usuario", usuario(token), "admin", requisicao.isUserInRole("admin"));
	}

	// Todas as cavalgadas, inclusive as que já passaram, na ordem do carrossel.
	@GetMapping("/eventos")
	public List<EventoResposta> listarEventos() {
		return eventoRepository.findAll(Sort.by("ordem")).stream()
				.map(EventoResposta::new)
				.toList();
	}

	@PostMapping("/eventos")
	@ResponseStatus(HttpStatus.CREATED)
	@Transactional
	public EventoResposta criar(@Valid @RequestBody EventoDados dados, @AuthenticationPrincipal Jwt token) {
		Evento evento = new Evento();
		preencher(evento, dados);
		evento.definirOrdem(eventoRepository.maiorOrdem() + 1);
		Evento salvo = eventoRepository.save(evento);
		registrar(token, "CRIOU", salvo, "Criou a cavalgada \"" + salvo.getTitulo() + "\"");
		return new EventoResposta(salvo);
	}

	// Recebe todos os ids na nova ordem. A posição na lista vira a ordem do carrossel.
	@PutMapping("/eventos/ordem")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Transactional
	public void reordenar(@Valid @RequestBody OrdemDados dados, @AuthenticationPrincipal Jwt token) {
		List<Evento> eventos = eventoRepository.findAll();
		if (dados.ids().size() != eventos.size() || new HashSet<>(dados.ids()).size() != eventos.size()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A lista de ordem precisa ter todas as cavalgadas.");
		}
		Map<Long, Evento> porId = new HashMap<>();
		eventos.forEach(e -> porId.put(e.getId(), e));
		for (int posicao = 0; posicao < dados.ids().size(); posicao++) {
			Evento evento = porId.get(dados.ids().get(posicao));
			if (evento == null) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cavalgada desconhecida na lista.");
			}
			evento.definirOrdem(posicao + 1);
		}
		logRepository.save(new LogAlteracao(usuario(token), "EDITOU", "evento", null, "Mudou a ordem das cavalgadas"));
	}

	@PutMapping("/eventos/{id}")
	@Transactional
	public EventoResposta editar(@PathVariable Long id, @Valid @RequestBody EventoDados dados,
			@AuthenticationPrincipal Jwt token) {
		Evento evento = buscar(id);
		Map<String, String> antes = evento.camposParaLog();
		preencher(evento, dados);
		String mudancas = diferencas(antes, evento.camposParaLog());
		if (!mudancas.isEmpty()) {
			registrar(token, "EDITOU", evento, "Editou \"" + evento.getTitulo() + "\": " + mudancas);
		}
		return new EventoResposta(evento);
	}

	@DeleteMapping("/eventos/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Transactional
	public void excluir(@PathVariable Long id, @AuthenticationPrincipal Jwt token) {
		Evento evento = buscar(id);
		if (pedidoRepository.existsByEventoId(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"Esta cavalgada já tem pedidos. Mude o status para Encerrado em vez de excluir.");
		}
		eventoRepository.delete(evento);
		registrar(token, "EXCLUIU", evento, "Excluiu a cavalgada \"" + evento.getTitulo() + "\"");
	}

	@GetMapping("/logs")
	public List<LogResposta> listarLogs() {
		return logRepository.findTop200ByOrderByCriadoEmDesc().stream().map(LogResposta::new).toList();
	}

	private Evento buscar(Long id) {
		return eventoRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Evento não encontrado"));
	}

	private void preencher(Evento evento, EventoDados d) {
		evento.preencher(d.titulo(), d.descricao(), d.data(), d.horario(), d.local(), d.cidade(), d.preco(),
				d.vagas(), d.imagemUrl(), d.status(), d.fotos(), d.descricaoIngresso());
		evento.definirAdicionais(d.adicionais());
	}

	private void registrar(Jwt token, String acao, Evento evento, String descricao) {
		logRepository.save(new LogAlteracao(usuario(token), acao, "evento", evento.getId(), descricao));
	}

	private String usuario(Jwt token) {
		String nome = token.getClaimAsString("preferred_username");
		return nome != null ? nome : token.getSubject();
	}

	// "preço: 120.00 → 150.00; vagas: 30 → 28"
	private String diferencas(Map<String, String> antes, Map<String, String> depois) {
		List<String> mudancas = new ArrayList<>();
		depois.forEach((campo, novo) -> {
			String velho = antes.get(campo);
			if (!velho.equals(novo)) {
				mudancas.add(campo + ": " + resumir(velho) + " → " + resumir(novo));
			}
		});
		return String.join("; ", mudancas);
	}

	private String resumir(String texto) {
		return texto.length() > 60 ? texto.substring(0, 60) + "…" : texto;
	}
}
