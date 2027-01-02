package br.com.cavalgadasparana.adm;

import br.com.cavalgadasparana.evento.AdicionalDados;
import br.com.cavalgadasparana.evento.Evento;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

// Corpo do cadastro/edição de cavalgada enviado pelo adm.
public record EventoDados(
		@NotBlank @Size(max = 150) String titulo,
		@NotBlank String descricao,
		@NotNull LocalDate data,
		@NotNull LocalTime horario,
		@NotBlank @Size(max = 150) String local,
		@NotBlank @Size(max = 100) String cidade,
		@NotNull @PositiveOrZero BigDecimal preco,
		@NotNull @PositiveOrZero Integer vagas,
		@Size(max = 300) String imagemUrl,
		@NotNull Evento.Status status,
		@Size(max = 20) List<@Size(max = 300) String> fotos,
		@Valid @Size(max = 30) List<AdicionalDados> adicionais,
		@Size(max = 300) String descricaoIngresso) {
}
