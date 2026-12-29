package br.com.cavalgadasparana.site;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

// Um valor do site (texto, foto ou contato), identificado pela chave.
@Entity
public class SiteConfig {

	@Id
	private String chave;
	private String valor;

	protected SiteConfig() {}

	public SiteConfig(String chave, String valor) {
		this.chave = chave;
		this.valor = valor;
	}

	public String getChave() { return chave; }
	public String getValor() { return valor; }
}
