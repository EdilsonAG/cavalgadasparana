package br.com.cavalgadasparana.evento;

import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/eventos")
public class EventoController {

	private final EventoRepository eventoRepository;

	public EventoController(EventoRepository eventoRepository) {
		this.eventoRepository = eventoRepository;
	}

	@GetMapping
	public List<EventoResposta> listarProximos() {
		return eventoRepository.findByDataGreaterThanEqualOrderByOrdemAscDataAscHorarioAsc(LocalDate.now())
				.stream()
				.map(EventoResposta::new)
				.toList();
	}

	@GetMapping("/{id}")
	public EventoResposta buscar(@PathVariable Long id) {
		Evento evento = eventoRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Evento não encontrado"));
		return new EventoResposta(evento);
	}
}
