package br.com.cavalgadasparana.pedido;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.math.BigDecimal;

@Entity
public class PedidoItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "pedido_id")
	private Pedido pedido;

	private Long adicionalId;
	private String nome;
	private BigDecimal preco;
	private Integer quantidade;

	protected PedidoItem() {}

	PedidoItem(Pedido pedido, Long adicionalId, String nome, BigDecimal preco, int quantidade) {
		this.pedido = pedido;
		this.adicionalId = adicionalId;
		this.nome = nome;
		this.preco = preco;
		this.quantidade = quantidade;
	}

	public Long getAdicionalId() { return adicionalId; }
	public String getNome() { return nome; }
	public BigDecimal getPreco() { return preco; }
	public Integer getQuantidade() { return quantidade; }
}
