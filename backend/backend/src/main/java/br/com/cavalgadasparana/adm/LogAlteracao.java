package br.com.cavalgadasparana.adm;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Instant;

@Entity
public class LogAlteracao {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Instant criadoEm;
	private String usuario;
	private String acao;
	private String entidade;
	private Long entidadeId;
	private String descricao;

	protected LogAlteracao() {}

	public LogAlteracao(String usuario, String acao, String entidade, Long entidadeId, String descricao) {
		this.criadoEm = Instant.now();
		this.usuario = usuario;
		this.acao = acao;
		this.entidade = entidade;
		this.entidadeId = entidadeId;
		this.descricao = descricao;
	}

	public Long getId() { return id; }
	public Instant getCriadoEm() { return criadoEm; }
	public String getUsuario() { return usuario; }
	public String getAcao() { return acao; }
	public String getEntidade() { return entidade; }
	public Long getEntidadeId() { return entidadeId; }
	public String getDescricao() { return descricao; }
}
