package br.com.cavalgadasparana.evento;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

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

	@Enumerated(EnumType.STRING)
	private Status status;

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
	public Status getStatus() { return status; }
}
