package br.com.cavalgadasparana.pagamento;

// O que o site faz depois de criar o pedido. Por enquanto só existe ABRIR_LINK
// (WhatsApp, e depois a página de checkout de um gateway); Pix com QR Code ganharia outro tipo.
public record ResultadoPagamento(String tipo, String url) {

	public static ResultadoPagamento abrirLink(String url) {
		return new ResultadoPagamento("ABRIR_LINK", url);
	}
}
