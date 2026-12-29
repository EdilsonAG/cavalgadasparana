package br.com.cavalgadasparana.foto;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Arrays;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class FotoController {

	// Nome gerado por nós (uuid + extensão). Qualquer outro formato é recusado, o que barra "../".
	private static final Pattern NOME_VALIDO = Pattern.compile("[0-9a-f\\-]{36}\\.(png|jpg|webp)");

	private final Path pasta;

	public FotoController(@Value("${app.pasta-fotos}") String pasta) throws IOException {
		this.pasta = Path.of(pasta).toAbsolutePath().normalize();
		Files.createDirectories(this.pasta);
	}

	// O limite de tamanho (5 MB) está em application.properties.
	@PostMapping("/api/admin/fotos")
	@ResponseStatus(HttpStatus.CREATED)
	public Map<String, String> enviar(@RequestParam("arquivo") MultipartFile arquivo) throws IOException {
		byte[] conteudo = arquivo.getBytes();
		String extensao = descobrirExtensao(conteudo);
		if (extensao == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie uma imagem PNG, JPG ou WEBP.");
		}
		String nome = UUID.randomUUID() + "." + extensao;
		Files.write(pasta.resolve(nome), conteudo);
		return Map.of("url", "/api/fotos/" + nome);
	}

	// Pública: é daqui que o site carrega as fotos.
	@GetMapping("/api/fotos/{nome}")
	public ResponseEntity<Resource> ver(@PathVariable String nome) {
		if (!NOME_VALIDO.matcher(nome).matches()) {
			return ResponseEntity.notFound().build();
		}
		Path arquivo = pasta.resolve(nome);
		if (!Files.isRegularFile(arquivo)) {
			return ResponseEntity.notFound().build();
		}
		MediaType tipo = nome.endsWith(".png") ? MediaType.IMAGE_PNG
				: nome.endsWith(".jpg") ? MediaType.IMAGE_JPEG
				: MediaType.parseMediaType("image/webp");
		// O nome nunca se repete, então o navegador pode guardar a foto por um ano.
		return ResponseEntity.ok()
				.contentType(tipo)
				.cacheControl(CacheControl.maxAge(Duration.ofDays(365)).immutable())
				.body(new FileSystemResource(arquivo));
	}

	// Confere pelos primeiros bytes do arquivo, não pelo nome nem pelo tipo que o navegador informou.
	// SVG fica de fora de propósito: pode carregar script.
	private String descobrirExtensao(byte[] b) {
		if (b.length > 12 && Arrays.equals(Arrays.copyOf(b, 8), new byte[] {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A})) {
			return "png";
		}
		if (b.length > 3 && b[0] == (byte) 0xFF && b[1] == (byte) 0xD8 && b[2] == (byte) 0xFF) {
			return "jpg";
		}
		if (b.length > 12 && new String(b, 0, 4, StandardCharsets.US_ASCII).equals("RIFF")
				&& new String(b, 8, 4, StandardCharsets.US_ASCII).equals("WEBP")) {
			return "webp";
		}
		return null;
	}
}
