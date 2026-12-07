# Tasker

Aplicação interna para comunicação entre equipes e gerenciamento simples de tarefas.

O MVP inclui:

- autenticação JWT com access token (15 min) e refresh token (180 dias);
- cadastro de usuários somente pelo administrador;
- projetos e membership (somente o administrador cria, edita, exclui e gerencia pessoas);
- dashboard para administradores (tarefas ativas, concluídas e por pessoa);
- chat em tempo real por projeto (WebSocket), com resposta citada no estilo WhatsApp;
- aviso de nova mensagem mesmo fora do projeto (som, badge em Projetos e no card);
- anexos de imagem (JPEG, PNG, WEBP), TXT e ZIP, até 5 MB, no chat e nas tarefas;
- lista de tarefas por projeto, com ordem livre e status A fazer / Em andamento / Concluído.

## Stack

- Backend: Python, FastAPI, SQLAlchemy 2, Alembic, PostgreSQL (`psycopg`), Pydantic v2, JWT, Argon2
- Frontend: React, Vite, TypeScript, React Router, Axios

## Estrutura

```text
tasker/
├── backend/                 API FastAPI, migrations e testes
├── frontend/                Interface React
├── docker-compose.dev.yml   PostgreSQL local
├── docker-compose.yml       Stack de produção (VPS)
└── README.md
```

## Configuração

A aplicação **não possui host de banco hardcoded**. Toda conexão sai de variáveis de ambiente.

### Backend

```bash
cd backend
copy .env.example .env
```

Edite o `.env` e defina pelo menos:

```env
APP_ENV=development
DATABASE_URL=postgresql+psycopg://tasker:tasker@localhost:5432/tasker
JWT_SECRET_KEY=uma-chave-longa-e-secreta
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=180
UPLOAD_MAX_SIZE_MB=5
UPLOAD_DIRECTORY=./uploads
STORAGE_QUOTA_GB=10
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
DB_POOL_TIMEOUT=30
DB_POOL_RECYCLE=1800
FRONTEND_URL=http://localhost:5175
```

O arquivo `.env` não deve ser versionado.

A aplicação **não possui host de banco hardcoded**. Em desenvolvimento o Postgres sobe no Docker (`localhost:5432`). Em produção o Compose aponta para o serviço `tasker-db`.

### Frontend

```bash
cd frontend
copy .env.example .env
```

```env
VITE_API_URL=http://localhost:8002
VITE_WS_URL=ws://localhost:8002
```

## PostgreSQL no Docker (desenvolvimento)

```powershell
cd C:\Dev\tasker
docker compose -f docker-compose.dev.yml up -d
```

Isso sobe o Postgres 16 em `localhost:5432` (usuário/senha `tasker`, banco `tasker`). Os dados ficam no volume Docker `tasker-dev_pgdata`.

```env
DATABASE_URL=postgresql+psycopg://tasker:tasker@localhost:5432/tasker
```

Para parar: `docker compose -f docker-compose.dev.yml down` (o volume permanece). Para apagar os dados: `docker compose -f docker-compose.dev.yml down -v`.

## Como iniciar

Fluxo local (Vite + FastAPI na máquina, PostgreSQL no Docker):

1. Subir o Postgres (`docker compose -f docker-compose.dev.yml up -d`)
2. Copiar `.env.example` para `.env` no backend e no frontend
3. Definir `JWT_SECRET_KEY` (o `DATABASE_URL` do example já aponta para o Docker)
4. Instalar dependências
5. Executar migrations
6. Criar o primeiro admin
7. Iniciar FastAPI
8. Iniciar React

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
python -m app.scripts.create_admin --name "Administrador" --cpf 00000000000 --email admin@exemplo.com --organization "Minha empresa"
uvicorn main:app --reload --host 0.0.0.0 --port 8002
```

Há as migrations `001_initial` (organizações, usuários, projetos, chat e tarefas) e `002_message_reply_to` (resposta citada no chat). Os IDs das tabelas são inteiros autoincrementais, não UUID.

Ao criar o primeiro administrador, o sistema cria automaticamente uma **organização** e coloca esse usuário como administrador dela. Os usuários que ele cadastrar passam a pertencer à mesma organização. Administradores não veem usuários nem projetos de outras organizações.

Se o banco já está na `001_initial`, rode `alembic upgrade head` para aplicar a `002` — não é preciso apagar dados. Só recrie o banco se ele ainda tiver o schema antigo de antes da `001_initial`.

O script de admin também aceita entrada interativa se os argumentos forem omitidos.

### Login pelo Auther

O Tasker não guarda senha. O login é CPF e senha, conferidos no Auther (`AUTHENTICATOR_BASE_URL` + `AUTHENTICATOR_API_KEY` no `backend/.env`). Cada usuário do Tasker tem o `cpf` e o `person_id` da pessoa no Auther.

- Cadastrar usuário (admin ou `create_admin`): se o CPF já existe no Auther, a pessoa entra com a senha que já tem; se não existe, informe o e-mail e o Auther manda o convite para definir a senha
- Esqueci a senha, definir senha e trocar senha passam pelo Auther. A origem `PUBLIC_APP_URL` precisa estar no `REDIRECT_ALLOWLIST` do Auther
- **Sair** encerra só este aparelho. **Sair de todos** encerra todas as sessões do usuário no Tasker
- Desativar o usuário, trocar a senha ou desativar a pessoa no Auther derruba as sessões abertas

### Frontend

```bash
cd frontend
npm install
npm run dev -- --host
```

Acesse `http://localhost:5175` nesta máquina.

## Acessar de outro computador

Sim: outro PC na mesma rede pode abrir o frontend, mas **não use `localhost`**. `localhost` só funciona na máquina que está rodando o projeto.

1. Descubra o IPv4 local:

```powershell
ipconfig
```

Exemplo: `192.168.18.32`.

2. Ajuste `frontend/.env` para apontar a API e o WebSocket para esse IP:

```env
VITE_API_URL=http://SEU_IP:8002
VITE_WS_URL=ws://SEU_IP:8002
```

3. Ajuste `backend/.env` para o CORS aceitar a origem do frontend:

```env
FRONTEND_URL=http://localhost:5175,http://SEU_IP:5175
```

Se precisar das duas origens (localhost e IP), separe por vírgula.

4. Reinicie backend e frontend depois de alterar os `.env`.

5. Suba os serviços escutando na rede:

```powershell
cd C:\Dev\tasker\backend
.\.venv\Scripts\activate
uvicorn main:app --reload --host 0.0.0.0 --port 8002
```

```powershell
cd C:\Dev\tasker\frontend
npm run dev -- --host
```

6. No outro PC, abra:

```text
http://SEU_IP:5175
```

Os dois computadores precisam estar na mesma rede. Se não abrir, libere as portas **5175** e **8002** no Firewall do Windows.

## Health check

- `GET /health` — aplicação no ar
- `GET /health/db` — `SELECT 1` no PostgreSQL (sem expor credenciais)

## Testes

Os testes de regras críticas exigem `DATABASE_URL` apontando para PostgreSQL.

Eles criam usuários com nome `Admin <id>` / `Colaborador <id>` (não apagam o banco). Use um banco de desenvolvimento/teste, não produção. O Auther é simulado nos testes.

```bash
cd backend
pytest
```

Cobertura mínima:

- login válido e inválido
- refresh válido e inválido
- colaborador não cadastra usuário
- colaborador não adiciona nem remove membros
- admin vê o dashboard geral dos projetos
- colaborador não cria projeto
- usuário fora do projeto não acessa mensagens, tarefas ou WebSocket
- não atribuir tarefa a quem não é membro
- colaborador gerencia tarefas do projeto
- admin gerencia tarefa
- ordem livre dos cards
- projetos mantêm a ordem de criação
- administrador edita e exclui projeto
- colaborador não edita nem exclui projeto
- CPF único
- alteração da própria senha (pelo Auther)
- sair e sair de todos
- admin cria organização automaticamente
- usuários criados entram na organização do admin
- admin não lista usuários de outra organização

## Perfis

| Código         | Interface      |
| -------------- | -------------- |
| `ADMIN`        | Administrador  |
| `COLLABORATOR` | Colaborador    |

O administrador vê os projetos da **própria organização**, cadastra usuários dessa organização, gerencia membros e acompanha o andamento geral (tarefas ativas, concluídas, por pessoa e o uso da cota de armazenamento `STORAGE_QUOTA_GB`).

O colaborador vê os projetos dos quais participa e, nesses projetos, pode criar projetos e gerenciar tarefas. Só o administrador adiciona ou remove pessoas. Qualquer pessoa altera a própria senha (e entra de novo em seguida).

## Docker e produção

No desenvolvimento: só o Postgres vai no Docker (`docker-compose.dev.yml`). FastAPI e Vite continuam na máquina.

No VPS: o stack completo (web + api + Postgres) segue o padrão do ClockUp. Guia: [docs/HOSTINGER.md](docs/HOSTINGER.md).

Resumo em produção: `tasker.zioncor.com.br` → nginx do frontend; `/api` e `/ws` → FastAPI; Postgres só na rede Docker, sem porta pública.
