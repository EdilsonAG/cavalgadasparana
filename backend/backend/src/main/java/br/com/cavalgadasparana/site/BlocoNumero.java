package br.com.cavalgadasparana.site;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

// Bloco de número da home, como "+40 cavalgadas".
@Entity
public class BlocoNumero {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Integer ordem;
	private String numero;
	private String rotulo;

	protected BlocoNumero() {}

	public BlocoNumero(int ordem, String numero, String rotulo) {
		this.ordem = ordem;
		this.numero = numero;
		this.rotulo = rotulo;
	}

	public String getNumero() { return numero; }
	public String getRotulo() { return rotulo; }
}
