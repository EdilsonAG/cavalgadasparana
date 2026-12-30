package br.com.cavalgadasparana.pedido;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

// Corpo do pedido enviado pelo site.
public record PedidoDados(
		@NotBlank @Size(max = 120) String nome,
		String cpf, // opcional
		@Email @Size(max = 150) String email, // opcional
		@NotBlank String telefone,
		@Size(max = 250) String endereco, // opcional
		@NotNull @Min(1) @Max(50) Integer ingressos,
		@Valid @Size(max = 30) List<Item> adicionais,
		@NotBlank String metodo) {

	public record Item(@NotNull Long adicionalId, @NotNull @Min(1) @Max(100) Integer quantidade) {
	}
}
