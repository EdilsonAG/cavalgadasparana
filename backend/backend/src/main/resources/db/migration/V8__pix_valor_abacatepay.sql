-- Pix: pedidos a partir deste total vão para o AbacatePay; abaixo, para o Mercado Pago.
-- Para mudar: UPDATE site_config SET valor = '100.00' WHERE chave = 'pix_valor_abacatepay';
INSERT INTO site_config (chave, valor) VALUES ('pix_valor_abacatepay', '81.00');
