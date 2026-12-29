-- Histórico de tudo que o adm altera. Só se insere; nunca se edita nem se apaga.
CREATE TABLE log_alteracao (
    id          BIGSERIAL PRIMARY KEY,
    criado_em   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    usuario     VARCHAR(100) NOT NULL,
    acao        VARCHAR(20)  NOT NULL,
    entidade    VARCHAR(50)  NOT NULL,
    entidade_id BIGINT,
    descricao   TEXT         NOT NULL
);

CREATE INDEX idx_log_alteracao_criado_em ON log_alteracao (criado_em DESC);
