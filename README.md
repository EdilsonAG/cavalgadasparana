# Cavalgadas Paraná

Site de passeios a cavalo e cavalgadas no Paraná. Fase 1: vitrine (sem login e sem pagamento online).

- `backend/backend/`: Spring Boot (Java 25), JPA, Flyway, Postgres.
- `frontend/`: React + Vite + TypeScript, servido por nginx.

## Rodar

```
cp .env.example .env   # defina a senha do banco
docker compose up -d --build
```

Acesse `http://cavalgadasparana.jarvis.localhost`. A API fica em `/api/eventos`.

## Configurar

- Número do WhatsApp: `frontend/src/config.ts`.
- Novas cavalgadas: nova migração Flyway em `backend/backend/src/main/resources/db/migration/`.
