package br.com.cavalgadasparana.evento;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record EventoResposta(
		Long id,
		String titulo,
		String descricao,
		LocalDate data,
		LocalTime horario,
		String local,
		String cidade,
		BigDecimal preco,
		Integer vagas,
		String imagemUrl,
		Evento.Status status,
		List<String> fotos) {

	public EventoResposta(Evento e) {
		this(e.getId(), e.getTitulo(), e.getDescricao(), e.getData(), e.getHorario(), e.getLocal(),
				e.getCidade(), e.getPreco(), e.getVagas(), e.getImagemUrl(), e.getStatus(), List.copyOf(e.getFotos()));
	}
}
