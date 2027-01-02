package br.com.cavalgadasparana.evento;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

// Um adicional enviado pelo adm. Com id = atualiza o existente; sem id = cria.
public record AdicionalDados(
		Long id,
		@NotBlank @Size(max = 80) String nome,
		@NotNull @PositiveOrZero BigDecimal preco,
		@Positive Integer limite,
		@Size(max = 300) String descricao) {
}
