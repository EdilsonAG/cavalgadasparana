-- Itens extras vendidos junto com a cavalgada (almoço, bebida...). "limite" vazio = sem limite.
CREATE TABLE evento_adicional (
    id        BIGSERIAL PRIMARY KEY,
    evento_id BIGINT        NOT NULL REFERENCES evento (id) ON DELETE CASCADE,
    ordem     INTEGER,
    nome      VARCHAR(80)   NOT NULL,
    preco     NUMERIC(10,2) NOT NULL,
    limite    INTEGER
);

-- Pedido feito no site. Guarda os dados de quem comprou para retirar/entrar no dia.
CREATE TABLE pedido (
    id            BIGSERIAL PRIMARY KEY,
    codigo        VARCHAR(10)   NOT NULL UNIQUE,
    evento_id     BIGINT        NOT NULL REFERENCES evento (id),
    nome          VARCHAR(120)  NOT NULL,
    cpf           VARCHAR(11)   NOT NULL,
    email         VARCHAR(150)  NOT NULL,
    telefone      VARCHAR(20)   NOT NULL,
    endereco      VARCHAR(250)  NOT NULL,
    ingressos     INTEGER       NOT NULL,
    preco_ingresso NUMERIC(10,2) NOT NULL,
    total         NUMERIC(10,2) NOT NULL,
    metodo        VARCHAR(20)   NOT NULL,
    status        VARCHAR(20)   NOT NULL,
    criado_em     TIMESTAMPTZ   NOT NULL
);
CREATE INDEX pedido_evento_idx ON pedido (evento_id);

-- Itens do pedido. Nome e preço são copiados: continuam valendo mesmo se o adicional mudar ou sair.
CREATE TABLE pedido_item (
    id           BIGSERIAL PRIMARY KEY,
    pedido_id    BIGINT        NOT NULL REFERENCES pedido (id) ON DELETE CASCADE,
    adicional_id BIGINT        REFERENCES evento_adicional (id) ON DELETE SET NULL,
    nome         VARCHAR(80)   NOT NULL,
    preco        NUMERIC(10,2) NOT NULL,
    quantidade   INTEGER       NOT NULL
);
