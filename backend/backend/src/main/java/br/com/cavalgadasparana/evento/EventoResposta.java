package br.com.cavalgadasparana.evento;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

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
		List<String> fotos,
		List<AdicionalResposta> adicionais,
		String descricaoIngresso) {

	// Sem as quantidades já vendidas (listas e adm): "restantes" fica igual ao limite.
	public EventoResposta(Evento e) {
		this(e, Map.of());
	}

	// vendidos: id do adicional -> quantidade já pedida. Usado na página do evento.
	public EventoResposta(Evento e, Map<Long, Long> vendidos) {
		this(e.getId(), e.getTitulo(), e.getDescricao(), e.getData(), e.getHorario(), e.getLocal(),
				e.getCidade(), e.getPreco(), e.getVagas(), e.getImagemUrl(), e.getStatus(), List.copyOf(e.getFotos()),
				e.getAdicionais().stream().map(a -> new AdicionalResposta(a, a.getId() == null ? 0L : vendidos.getOrDefault(a.getId(), 0L))).toList(),
				e.getDescricaoIngresso());
	}
}
