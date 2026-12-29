package br.com.cavalgadasparana.site;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

// Conteúdo editável do site: é o que o adm envia e o que o site público lê.
// email e instagram podem ficar vazios (o site esconde); o WhatsApp é obrigatório porque os botões dependem dele.
public record SiteDados(
		@Size(max = 300) String destaqueFoto,
		@NotBlank @Size(max = 120) String destaqueTexto,
		@NotBlank @Pattern(regexp = "\\d{10,15}", message = "Só dígitos, com DDI e DDD") String whatsapp,
		@Size(max = 150) String email,
		@Size(max = 60) String instagram,
		@NotNull @Size(max = 8) List<@Valid Numero> numeros) {

	public record Numero(@NotBlank @Size(max = 20) String numero, @NotBlank @Size(max = 60) String rotulo) {
	}
}
