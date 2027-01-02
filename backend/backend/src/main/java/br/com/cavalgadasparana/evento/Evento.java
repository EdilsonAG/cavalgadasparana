package br.com.cavalgadasparana.evento;

import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderColumn;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Entity
public class Evento {

	public enum Status { ABERTO, ESGOTADO, ENCERRADO }

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String titulo;
	private String descricao;
	private LocalDate data;
	private LocalTime horario;
	private String local;
	private String cidade;
	private BigDecimal preco;
	private Integer vagas;
	private String imagemUrl;
	private String descricaoIngresso;
	private Integer ordem;

	@Enumerated(EnumType.STRING)
	private Status status;

	// Galeria do carrossel da página do evento; a posição na lista é a ordem.
	@ElementCollection(fetch = FetchType.EAGER)
	@CollectionTable(name = "evento_foto", joinColumns = @JoinColumn(name = "evento_id"))
	@OrderColumn(name = "ordem")
	@Column(name = "url")
	private List<String> fotos = new ArrayList<>();

	// Adicionais (almoço, bebida...) na ordem em que o adm cadastrou.
	@OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
	@JoinColumn(name = "evento_id", nullable = false)
	@OrderColumn(name = "ordem")
	private List<Adicional> adicionais = new ArrayList<>();

	// Atualiza os que vieram com id, cria os novos e remove os que não vieram.
	public void definirAdicionais(List<AdicionalDados> dados) {
		Map<Long, Adicional> existentes = new LinkedHashMap<>();
		adicionais.forEach(a -> existentes.put(a.getId(), a));
		List<Adicional> novos = new ArrayList<>();
		for (AdicionalDados d : dados == null ? List.<AdicionalDados>of() : dados) {
			Adicional adicional = d.id() != null && existentes.containsKey(d.id()) ? existentes.get(d.id()) : new Adicional();
			adicional.preencher(d.nome(), d.preco(), d.limite(), d.descricao());
			novos.add(adicional);
		}
		adicionais.clear();
		adicionais.addAll(novos);
	}

	public void preencher(String titulo, String descricao, LocalDate data, LocalTime horario, String local,
			String cidade, BigDecimal preco, Integer vagas, String imagemUrl, Status status, List<String> fotos,
			String descricaoIngresso) {
		this.descricaoIngresso = (descricaoIngresso == null || descricaoIngresso.isBlank()) ? null : descricaoIngresso.trim();
		this.fotos.clear();
		if (fotos != null) {
			fotos.stream().filter(f -> f != null && !f.isBlank()).map(String::trim).forEach(this.fotos::add);
		}
		this.titulo = titulo.trim();
		this.descricao = descricao.trim();
		this.data = data;
		this.horario = horario;
		this.local = local.trim();
		this.cidade = cidade.trim();
		this.preco = preco.setScale(2, RoundingMode.HALF_UP);
		this.vagas = vagas;
		this.imagemUrl = (imagemUrl == null || imagemUrl.isBlank()) ? null : imagemUrl.trim();
		this.status = status;
	}

	// Campos com nome legível, usados para o log mostrar "o que mudou".
	public Map<String, String> camposParaLog() {
		Map<String, String> campos = new LinkedHashMap<>();
		campos.put("título", titulo);
		campos.put("descrição", descricao);
		campos.put("data", String.valueOf(data));
		campos.put("horário", String.valueOf(horario));
		campos.put("local", local);
		campos.put("cidade", cidade);
		campos.put("preço", String.valueOf(preco));
		campos.put("vagas", String.valueOf(vagas));
		campos.put("descrição do ingresso", String.valueOf(descricaoIngresso));
		campos.put("foto", String.valueOf(imagemUrl));
		campos.put("status", String.valueOf(status));
		campos.put("galeria", fotos.size() + " fotos: " + String.join(", ", fotos));
		campos.put("adicionais", adicionais.stream().map(a -> a.getNome() + " R$ " + a.getPreco()
				+ (a.getLimite() == null ? "" : " (limite " + a.getLimite() + ")")
				+ (a.getDescricao() == null ? "" : " - " + a.getDescricao())).collect(Collectors.joining(", ")));
		return campos;
	}

	public void definirOrdem(int ordem) { this.ordem = ordem; }

	public Long getId() { return id; }
	public String getTitulo() { return titulo; }
	public String getDescricao() { return descricao; }
	public LocalDate getData() { return data; }
	public LocalTime getHorario() { return horario; }
	public String getLocal() { return local; }
	public String getCidade() { return cidade; }
	public BigDecimal getPreco() { return preco; }
	public Integer getVagas() { return vagas; }
	public String getImagemUrl() { return imagemUrl; }
	public String getDescricaoIngresso() { return descricaoIngresso; }
	public Status getStatus() { return status; }
	public List<String> getFotos() { return fotos; }
	public List<Adicional> getAdicionais() { return adicionais; }
}
