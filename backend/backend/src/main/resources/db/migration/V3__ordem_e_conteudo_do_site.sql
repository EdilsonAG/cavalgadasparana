-- Ordem manual das cavalgadas (é a ordem do carrossel da home).
ALTER TABLE evento ADD COLUMN ordem INTEGER;
UPDATE evento SET ordem = posicao
FROM (SELECT id, ROW_NUMBER() OVER (ORDER BY data, horario) AS posicao FROM evento) AS ordenado
WHERE evento.id = ordenado.id;
ALTER TABLE evento ALTER COLUMN ordem SET NOT NULL;

-- Textos, foto de destaque e contatos do site (um valor por chave).
CREATE TABLE site_config (
    chave VARCHAR(50) PRIMARY KEY,
    valor TEXT NOT NULL
);

INSERT INTO site_config (chave, valor) VALUES
('destaque_foto',  'https://images.unsplash.com/photo-1534773728080-33d31da27ae5?w=900'),
('destaque_texto', 'Cavalo manso para quem nunca montou'),
('whatsapp',       '5541999999999'),
('email',          'contato@cavalgadasparana.com.br'),
('instagram',      '@cavalgadasparana');

-- Blocos de número da home ("+40 cavalgadas"), na ordem em que aparecem.
CREATE TABLE bloco_numero (
    id     BIGSERIAL PRIMARY KEY,
    ordem  INTEGER     NOT NULL,
    numero VARCHAR(20) NOT NULL,
    rotulo VARCHAR(60) NOT NULL
);

INSERT INTO bloco_numero (ordem, numero, rotulo) VALUES
(1, '+40',    'cavalgadas'),
(2, '12',     'cidades'),
(3, '+1.500', 'cavaleiros');
