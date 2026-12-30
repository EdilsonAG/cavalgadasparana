package br.com.cavalgadasparana.pedido;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Pedido {

	public enum Status { PENDENTE, PAGO, RETIRADO, CANCELADO }

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String codigo;
	private Long eventoId;
	private String nome;
	private String cpf;
	private String email;
	private String telefone;
	private String endereco;
	private Integer ingressos;
	private BigDecimal precoIngresso;
	private BigDecimal total;
	private String metodo;
	private Instant criadoEm;

	@Enumerated(EnumType.STRING)
	private Status status;

	@OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
	private List<PedidoItem> itens = new ArrayList<>();

	protected Pedido() {}

	public Pedido(String codigo, Long eventoId, String nome, String cpf, String email, String telefone,
			String endereco, int ingressos, BigDecimal precoIngresso, String metodo) {
		this.codigo = codigo;
		this.eventoId = eventoId;
		this.nome = nome.trim();
		this.cpf = cpf;
		this.email = email.trim();
		this.telefone = telefone;
		this.endereco = endereco.trim();
		this.ingressos = ingressos;
		this.precoIngresso = precoIngresso;
		this.metodo = metodo;
		this.status = Status.PENDENTE;
		this.criadoEm = Instant.now();
		this.total = precoIngresso.multiply(BigDecimal.valueOf(ingressos));
	}

	public void adicionarItem(Long adicionalId, String nome, BigDecimal preco, int quantidade) {
		itens.add(new PedidoItem(this, adicionalId, nome, preco, quantidade));
		total = total.add(preco.multiply(BigDecimal.valueOf(quantidade)));
	}

	public void mudarStatus(Status novo) { this.status = novo; }

	public Long getId() { return id; }
	public String getCodigo() { return codigo; }
	public Long getEventoId() { return eventoId; }
	public String getNome() { return nome; }
	public String getCpf() { return cpf; }
	public String getEmail() { return email; }
	public String getTelefone() { return telefone; }
	public String getEndereco() { return endereco; }
	public Integer getIngressos() { return ingressos; }
	public BigDecimal getPrecoIngresso() { return precoIngresso; }
	public BigDecimal getTotal() { return total; }
	public String getMetodo() { return metodo; }
	public Instant getCriadoEm() { return criadoEm; }
	public Status getStatus() { return status; }
	public List<PedidoItem> getItens() { return itens; }
}
