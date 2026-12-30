-- Fotos extras de cada cavalgada (carrossel da página do evento). "ordem" é a posição no carrossel.
CREATE TABLE evento_foto (
    evento_id BIGINT       NOT NULL REFERENCES evento (id) ON DELETE CASCADE,
    ordem     INTEGER      NOT NULL,
    url       VARCHAR(300) NOT NULL,
    PRIMARY KEY (evento_id, ordem)
);
