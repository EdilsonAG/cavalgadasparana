package br.com.cavalgadasparana.site;

import br.com.cavalgadasparana.adm.LogAlteracao;
import br.com.cavalgadasparana.adm.LogAlteracaoRepository;
import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SiteController {

	private final SiteConfigRepository configRepository;
	private final BlocoNumeroRepository numeroRepository;
	private final LogAlteracaoRepository logRepository;

	public SiteController(SiteConfigRepository configRepository, BlocoNumeroRepository numeroRepository,
			LogAlteracaoRepository logRepository) {
		this.configRepository = configRepository;
		this.numeroRepository = numeroRepository;
		this.logRepository = logRepository;
	}

	// Público: o site lê daqui o destaque, os números e os contatos. O adm usa a mesma leitura.
	@GetMapping({"/api/site", "/api/admin/site"})
	public SiteDados ler() {
		Map<String, String> valores = configRepository.findAll().stream()
				.collect(Collectors.toMap(SiteConfig::getChave, SiteConfig::getValor));
		List<SiteDados.Numero> numeros = numeroRepository.findAllByOrderByOrdemAsc().stream()
				.map(n -> new SiteDados.Numero(n.getNumero(), n.getRotulo()))
				.toList();
		return new SiteDados(valores.get("destaque_foto"), valores.get("destaque_texto"), valores.get("whatsapp"),
				valores.get("email"), valores.get("instagram"), numeros);
	}

	@PutMapping("/api/admin/site")
	@Transactional
	public SiteDados salvar(@Valid @RequestBody SiteDados dados, @AuthenticationPrincipal Jwt token) {
		SiteDados antes = ler();
		gravar("destaque_foto", dados.destaqueFoto());
		gravar("destaque_texto", dados.destaqueTexto());
		gravar("whatsapp", dados.whatsapp());
		gravar("email", dados.email());
		gravar("instagram", dados.instagram());

		// Os blocos são trocados por inteiro: apaga os antigos e grava a lista nova, na ordem recebida.
		numeroRepository.deleteAllInBatch();
		List<BlocoNumero> novos = new ArrayList<>();
		for (int i = 0; i < dados.numeros().size(); i++) {
			SiteDados.Numero n = dados.numeros().get(i);
			novos.add(new BlocoNumero(i + 1, n.numero().trim(), n.rotulo().trim()));
		}
		numeroRepository.saveAll(novos);

		SiteDados depois = ler();
		String mudancas = diferencas(antes, depois);
		if (!mudancas.isEmpty()) {
			logRepository.save(new LogAlteracao(usuario(token), "EDITOU", "site", null, "Editou o site: " + mudancas));
		}
		return depois;
	}

	// Texto vazio vira "" (e não null), o que o site entende como "remover".
	private void gravar(String chave, String valor) {
		configRepository.save(new SiteConfig(chave, valor == null ? "" : valor.trim()));
	}

	private String usuario(Jwt token) {
		String nome = token.getClaimAsString("preferred_username");
		return nome != null ? nome : token.getSubject();
	}

	private String diferencas(SiteDados antes, SiteDados depois) {
		Map<String, String[]> campos = new LinkedHashMap<>();
		campos.put("foto de destaque", new String[] {antes.destaqueFoto(), depois.destaqueFoto()});
		campos.put("texto de destaque", new String[] {antes.destaqueTexto(), depois.destaqueTexto()});
		campos.put("WhatsApp", new String[] {antes.whatsapp(), depois.whatsapp()});
		campos.put("e-mail", new String[] {antes.email(), depois.email()});
		campos.put("Instagram", new String[] {antes.instagram(), depois.instagram()});
		campos.put("números", new String[] {resumoNumeros(antes), resumoNumeros(depois)});

		List<String> mudancas = new ArrayList<>();
		campos.forEach((nome, par) -> {
			String velho = par[0] == null ? "" : par[0];
			String novo = par[1] == null ? "" : par[1];
			if (!velho.equals(novo)) {
				mudancas.add(nome + ": " + (velho.isEmpty() ? "(vazio)" : velho) + " → " + (novo.isEmpty() ? "(vazio)" : novo));
			}
		});
		return String.join("; ", mudancas);
	}

	private String resumoNumeros(SiteDados dados) {
		return dados.numeros().stream().map(n -> n.numero() + " " + n.rotulo()).collect(Collectors.joining(", "));
	}
}
