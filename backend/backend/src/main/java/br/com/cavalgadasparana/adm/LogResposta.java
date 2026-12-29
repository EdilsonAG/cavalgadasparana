package br.com.cavalgadasparana.adm;

import java.time.Instant;

public record LogResposta(Long id, Instant criadoEm, String usuario, String acao, String entidade, Long entidadeId,
		String descricao) {

	public LogResposta(LogAlteracao l) {
		this(l.getId(), l.getCriadoEm(), l.getUsuario(), l.getAcao(), l.getEntidade(), l.getEntidadeId(),
				l.getDescricao());
	}
}
