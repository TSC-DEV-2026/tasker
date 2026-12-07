# Log — login pelo Auther, CPF, sair de todos e visual do helper

**Data:** 2026-12-07  
**Sessão:** adição de feature

---

## ✅ O que foi feito

- Login passa a ser CPF e senha conferidos no Auther (`/api/v1/internal/auth/verify`). O Tasker não guarda mais senha
- Usuários ganham `cpf`, `person_id`, `auth_version` e `token_version`; `username` e `password_hash` saem
- Sair (só este aparelho) e Sair de todos (`POST /auth/logout-all`, sobe `token_version` e revoga os refresh)
- Refresh confere a pessoa no Auther: desativada ou senha trocada em outro sistema derruba a sessão
- Trocar senha, esqueci a senha e definir senha (convite) passam pelo Auther
- Cadastro de usuário por CPF; e-mail só quando a pessoa ainda não existe no Auther
- Colaborador não vê CPF de outras pessoas na lista de usuários
- Visual igual ao do auther/helper: paleta, cards, botões, cabeçalho no topo com Senha, Sair e Sair de todos

## 📁 Arquivos criados

- `backend/app/services/authenticator_client.py` — cliente HTTP do Auther
- `backend/alembic/versions/005_user_cpf.py` — colunas novas, login local opcional, revoga sessões antigas
- `backend/alembic/versions/006_drop_local_login.py` — exige CPF em todos e remove `username`/`password_hash`
- `frontend/src/components/PublicFrame.tsx` — moldura das telas públicas
- `frontend/src/pages/ForgotPassword/ForgotPasswordPage.tsx` — esqueci a senha
- `frontend/src/pages/ResetPassword/ResetPasswordPage.tsx` — definir senha pelo link
- `frontend/src/utils/digits.ts` — máscara de CPF

## ✏️ Arquivos modificados

- `backend/app/services/auth_service.py`, `api/routes/auth.py`, `api/routes/users.py` — fluxo pelo Auther, logout-all
- `backend/app/models/user.py`, `schemas/user.py`, `schemas/project.py`, `services/project_service.py` — CPF no lugar de username
- `backend/app/core/security.py`, `core/config.py` — `ver` no access token; config do Auther
- `backend/app/scripts/create_admin.py` — CPF e e-mail
- `backend/tests/*` — Auther simulado em memória; testes de CPF, sair e sair de todos
- `frontend/src/index.css`, `components/ui/*` — paleta e formas do helper; sidebar removida
- `frontend/src/layouts/AppLayout.tsx` — cabeçalho igual ao do helper
- `frontend/src/pages/Login/LoginPage.tsx`, `pages/Users/UsersPage.tsx`, `components/ChangePasswordModal.tsx` — CPF e senha do Auther
- `docker-compose.yml`, `backend/.env.example`, `README.md`, `docs/HOSTINGER.md` — configuração do Auther

## 🗑️ Arquivos removidos

- `backend/app/scripts/reset_password.py` — a senha agora é do Auther

## 🔗 Dependências adicionadas

- — (removida `pwdlib`)

## ⚠️ Decisões tomadas

- CPFs não entram no repositório (público). No deploy: `alembic upgrade 005_user_cpf`, preencher `users.cpf` no banco e depois `alembic upgrade head`
- Tokens continuam Bearer no `localStorage` (o WebSocket depende disso). A troca para cookie HttpOnly + CSRF fica para outro PR
- Se o Auther estiver fora do ar no refresh, a sessão continua; só o login novo depende dele

## 🐛 Problemas encontrados e soluções

- `test_member_can_read_storage_usage` usava `body` sem buscar → passa a chamar `GET /projects/storage`

## 📌 Pendências / próximos passos

- Servidor: `AUTHENTICATOR_BASE_URL`/`AUTHENTICATOR_API_KEY` no `.env` do tasker e `https://tasker.zioncor.com.br` no `REDIRECT_ALLOWLIST` do Auther
