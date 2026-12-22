CREATE TABLE evento (
    id         BIGSERIAL PRIMARY KEY,
    titulo     VARCHAR(150)  NOT NULL,
    descricao  TEXT          NOT NULL,
    data       DATE          NOT NULL,
    horario    TIME          NOT NULL,
    local      VARCHAR(150)  NOT NULL,
    cidade     VARCHAR(100)  NOT NULL,
    preco      NUMERIC(10,2) NOT NULL,
    vagas      INTEGER       NOT NULL,
    imagem_url VARCHAR(300),
    status     VARCHAR(20)   NOT NULL
);

INSERT INTO evento (titulo, descricao, data, horario, local, cidade, preco, vagas, imagem_url, status) VALUES
('Cavalgada da Serra do Mar',
 'Travessia de 18 km pelas trilhas da Serra do Mar, com paradas para fotos e café da manhã tropeiro na saída.',
 '2027-01-17', '07:00', 'Fazenda Recanto das Araucárias', 'Morretes', 120.00, 30,
 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=900', 'ABERTO'),
('Cavalgada dos Campos Gerais',
 'Passeio de 12 km pelos campos e capões de mata dos Campos Gerais, com almoço de churrasco ao final.',
 '2027-02-14', '08:30', 'Sítio Pouso do Tropeiro', 'Castro', 150.00, 25,
 'https://images.unsplash.com/photo-1534773728080-33d31da27ae5?w=900', 'ABERTO'),
('Cavalgada Luar de Março',
 'Cavalgada noturna de 8 km à luz da lua, com fogueira, música de viola e caldo ao fim do percurso.',
 '2027-03-13', '18:00', 'Rancho Boa Esperança', 'Palmeira', 90.00, 20,
 'https://images.unsplash.com/photo-1598974357801-cbca100e65d3?w=900', 'ESGOTADO');
