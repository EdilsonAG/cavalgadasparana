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

- Cavalgadas, ordem do carrossel, foto e texto de destaque, números da home e contatos (WhatsApp, e-mail, Instagram):
  tudo pelo painel do adm (`frontendadm`). Cada alteração fica registrada no Histórico.
- Fotos enviadas ficam no volume `fotos` (pasta definida em `PASTA_FOTOS`).
