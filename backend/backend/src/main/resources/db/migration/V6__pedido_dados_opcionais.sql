-- Só nome e telefone são obrigatórios no pedido; CPF, e-mail e endereço são opcionais.
ALTER TABLE pedido ALTER COLUMN cpf DROP NOT NULL;
ALTER TABLE pedido ALTER COLUMN email DROP NOT NULL;
ALTER TABLE pedido ALTER COLUMN endereco DROP NOT NULL;
