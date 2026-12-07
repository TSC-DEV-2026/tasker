# Log — Dashboard de volta, nome sem link e portas novas

**Data:** 2026-12-07  
**Sessão:** ajuste visual e portas

---

## ✅ O que foi feito

- Item "Dashboard" volta ao menu. Leva ao mesmo lugar que o nome "Tasker" levava: `/dashboard` para administrador e `/projects` para colaborador
- O nome "Tasker" no cabeçalho vira texto. Clicar nele não navega
- Cabeçalho com o mesmo comportamento do auther e do helper: links do menu sem mudança de cor no hover, botões fantasma com 32 px de altura e texto `text-sm`, mãozinha em todos os links e botões, seta normal no nome
- API passa a rodar na porta 8002 e o site local na 5175 (`strictPort`)
- Auther local passa a ser `http://localhost:8000`; em produção, `http://auther-api:8000`

## ✏️ Arquivos modificados

- `frontend/src/layouts/AppLayout.tsx` — Dashboard no menu, nome sem link, classes do cabeçalho
- `frontend/vite.config.ts` — porta 5175
- `frontend/src/services/client.ts` — padrão da API em `:8002`
- `frontend/.env.example`, `backend/.env.example`, `backend/app/core/config.py` — 5175, 8002 e Auther em 8000
- `backend/Dockerfile`, `docker-compose.yml` — uvicorn, `expose` e healthcheck em 8002
- `docs/HOSTINGER.md`, `README.md` — Caddy em `tasker-api:8002` e comandos locais

## ⚠️ Pontos de atenção

- O Caddy do servidor ainda aponta `/api/*` e `/ws/*` para `tasker-api:8000`. Trocar para 8002 no mesmo deploy em que a imagem nova subir
- Para colaborador, Dashboard e Projetos apontam para `/projects`

## 🧪 Verificação

- `npm run build` sem erro
- Site em `http://localhost:5175` com API fictícia na 8002 (o admin do seed não tem acesso ao Tasker e o banco do túnel é o de produção): Dashboard leva ao `/dashboard` como admin e ao `/projects` como colaborador; o nome não é link; cursor e cores conferidos com `getComputedStyle`
- Login real passou pela cadeia 5175 → 8002 → Auther 8000 e voltou a resposta do Auther
