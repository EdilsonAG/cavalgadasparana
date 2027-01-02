package br.com.cavalgadasparana.pagamento;

// O que o site faz depois de criar o pedido: ABRIR_LINK (WhatsApp, checkout de um gateway)
// ou PIX (url = imagem do QR Code; copiaECola = código para colar no banco).
public record ResultadoPagamento(String tipo, String url, String copiaECola) {

	public static ResultadoPagamento abrirLink(String url) {
		return new ResultadoPagamento("ABRIR_LINK", url, null);
	}

	public static ResultadoPagamento pix(String imagemQrCode, String copiaECola) {
		return new ResultadoPagamento("PIX", imagemQrCode, copiaECola);
	}
}
