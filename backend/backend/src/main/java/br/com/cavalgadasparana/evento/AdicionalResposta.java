package br.com.cavalgadasparana.evento;

import java.math.BigDecimal;

// restantes = null quando o adicional não tem limite.
public record AdicionalResposta(Long id, String nome, BigDecimal preco, Integer limite, Integer restantes, String descricao) {

	public AdicionalResposta(Adicional a, long vendidos) {
		this(a.getId(), a.getNome(), a.getPreco(), a.getLimite(),
				a.getLimite() == null ? null : (int) Math.max(0, a.getLimite() - vendidos), a.getDescricao());
	}
}
