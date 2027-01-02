package br.com.cavalgadasparana.evento;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.math.BigDecimal;
import java.math.RoundingMode;

// Item extra de uma cavalgada (almoço, bebida...). A posição na lista do evento é a ordem.
@Entity
@jakarta.persistence.Table(name = "evento_adicional")
public class Adicional {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String nome;
	private BigDecimal preco;
	private Integer limite;
	private String descricao;

	protected Adicional() {}

	public void preencher(String nome, BigDecimal preco, Integer limite, String descricao) {
		this.descricao = (descricao == null || descricao.isBlank()) ? null : descricao.trim();
		this.nome = nome.trim();
		this.preco = preco.setScale(2, RoundingMode.HALF_UP);
		this.limite = limite;
	}

	public Long getId() { return id; }
	public String getNome() { return nome; }
	public BigDecimal getPreco() { return preco; }
	public Integer getLimite() { return limite; }
	public String getDescricao() { return descricao; }
}
