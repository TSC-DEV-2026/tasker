# Deploy em produção (Hostinger / Docker + Caddy)

Guia para subir o **Tasker** no VPS Zioncor, no mesmo padrão do ClockUp: Compose na rede do Caddy, HTTPS automático, sem portas públicas no host.

O site público é um único domínio:

| Função | URL | Container |
|--------|-----|-----------|
| Interface | `https://tasker.zioncor.com.br` | `tasker-web:80` (nginx + build Vite) |
| API REST | `https://tasker.zioncor.com.br/api/...` | `tasker-api:8002` (Caddy remove o prefixo `/api`) |
| WebSocket | `wss://tasker.zioncor.com.br/ws/...` | `tasker-api:8002` |
| Postgres | **não** público | `tasker-db` |

- Código no servidor: `/opt/tasker`
- Rede Docker externa (Caddy): `zioncor-prod_zioncor`
No desenvolvimento, o Postgres sobe com `docker-compose.dev.yml` em `localhost:5432`. No VPS ele entra neste Compose, sem porta pública.

---

## 1) Pré-requisitos

- SSH no VPS
- Docker + Docker Compose
- Rede `zioncor-prod_zioncor` já existente (Caddy do Zioncor)
- DNS `tasker.zioncor.com.br` apontando para o VPS

```bash
curl -4 ifconfig.me
```

Use esse valor no lugar de `<IP_DO_VPS>`.

---

## 2) DNS

Na zona do domínio (ex.: Locaweb), um registro A:

```text
tasker      A    <IP_DO_VPS>
```

Conferir:

```bash
nslookup tasker.zioncor.com.br
```

Não é necessário um subdomínio `tasker-api`: a API entra pelo mesmo host em `/api` e `/ws`.

---

## 3) Primeiro deploy — código e `.env`

```bash
mkdir -p /opt/tasker
cd /opt/tasker
git clone git@github.com:TSC-DEV-2026/tasker.git .
cp backend/.env.example backend/.env
nano backend/.env
chmod 600 backend/.env
```

O Compose **sobrescreve** `DATABASE_URL`, `UPLOAD_DIRECTORY` e `FRONTEND_URL` em runtime para o Postgres interno e o domínio de produção. O `.env` ainda precisa do JWT.

Modelo (troque o secret):

```env
APP_ENV=production

DATABASE_URL=postgresql+psycopg://tasker:tasker@tasker-db:5432/tasker

JWT_SECRET_KEY=<SECRET_KEY_LONGA_E_ALEATORIA>

ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=180

UPLOAD_MAX_SIZE_MB=5
UPLOAD_DIRECTORY=/app/uploads
STORAGE_QUOTA_GB=10

DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
DB_POOL_TIMEOUT=30
DB_POOL_RECYCLE=1800

FRONTEND_URL=https://tasker.zioncor.com.br
```

| Variável | Observação |
|----------|------------|
| `JWT_SECRET_KEY` | String longa e aleatória. Nunca use `change-me`. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access JWT. Padrão 15. |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh no banco, revogável. Padrão 180 (6 meses). |
| `STORAGE_QUOTA_GB` | Cota de gestão exibida no dashboard do admin (padrão 10). **Não** reserva disco na VPS. |
| `backend/.env` | `chmod 600`. **Nunca** commit no Git. |

Default do Postgres no Compose: usuário/senha/banco `tasker`. São valores de bootstrap — troque a senha em produção se o VPS for compartilhado.

---

## 4) Migração WorkHub → Tasker (dez/2026)

O projeto se chamava WorkHub (`/opt/workhub`, containers `workhub-*`, banco/usuário/senha `workhub`, porta `5435`). Na troca para Tasker:

- O dump do banco `workhub` foi restaurado no `tasker-db` novo (banco/usuário/senha `tasker`), com `pg_dump -Fc --no-owner --no-privileges` e `pg_restore --no-owner --role=tasker`.
- Os anexos do volume `workhub_uploads` foram copiados para `tasker_uploads`.
- O `backend/.env` (JWT incluso) foi reaproveitado, trocando só o domínio e o banco. Os logins continuam valendo.
- O Caddy passou de `sites/workhub.caddy` para `sites/tasker.caddy`.
- O dump de segurança fica em `/root/backups/`.

**Não** rode `python -m app.scripts.create_admin` numa base migrada.

Confira:

```bash
docker exec tasker-api python -c "import urllib.request; print(urllib.request.urlopen('http://127.0.0.1:8002/health').read())"
curl -s https://tasker.zioncor.com.br/api/health
```

DBeaver: database `tasker`, user/senha `tasker`, porta `5434`.

---

## 5) Subir stack + migration + admin (instalação nova)

```bash
cd /opt/tasker
docker compose up -d --build
docker compose ps
```

Espere o Postgres ficar healthy. Depois:

```bash
docker compose exec tasker-api alembic upgrade head
docker compose exec -it tasker-api python -m app.scripts.create_admin
```

Informe nome, CPF e (opcional) o nome da organização. Se o CPF ainda não existir no Auther, passe `--email` para ele mandar o convite de senha. Se omitir a organização, o sistema usa `Organização de <nome>`.

Isso cria a **organização** e o administrador dela. Os usuários que esse admin cadastrar na interface entram na mesma organização.

Health interno:

```bash
docker exec tasker-api python -c "import urllib.request; print(urllib.request.urlopen('http://127.0.0.1:8002/health').read())"
```

---

## 6) Caddy (proxy HTTPS)

Edite o Caddyfile do infra Zioncor:

```bash
nano /opt/zioncor/zioncor-infra/caddy/Caddyfile
```

Inclua **um** bloco (não precisa de `tasker-api`):

```
tasker.zioncor.com.br {
        encode gzip

        handle /ws/* {
                reverse_proxy tasker-api:8002
        }

        handle_path /api/* {
                reverse_proxy tasker-api:8002
        }

        handle {
                reverse_proxy tasker-web:80
        }
}
```

`handle_path` remove `/api` antes de encaminhar: `/api/auth/login` chega na API como `/auth/login`.

Recarregue o Caddy:

```bash
cd /opt/zioncor/zioncor-infra
docker compose -f docker-compose.prod.yml --env-file .env.prod exec caddy caddy reload --config /etc/caddy/Caddyfile
```

---

## 7) Verificar se está no ar

```bash
curl -s https://tasker.zioncor.com.br/api/health
curl -sI https://tasker.zioncor.com.br
```

Abra https://tasker.zioncor.com.br e entre com o admin criado no passo 4.

---

## 8) Atualizar depois de mudanças no código

Sem apagar dados:

```bash
cd /opt/tasker
chmod +x deploy.sh   # só na primeira vez
./deploy.sh
docker compose exec tasker-api alembic upgrade head
```

O `deploy.sh` faz `git pull && docker compose up -d --build`. O schema atual inclui a revision `004_general_channel` (canal Geral). Depois do deploy, rode `alembic upgrade head` — as migrations recentes **não** apagam dados.

### Reset completo (perigoso)

Apaga o Postgres e os anexos deste stack.

```bash
cd /opt/tasker
git pull
docker compose down
docker volume rm tasker_pgdata tasker_uploads
docker compose up -d --build
docker compose exec tasker-api alembic upgrade head
docker compose exec -it tasker-api python -m app.scripts.create_admin
```

---

## 9) DBeaver (PC → Postgres no Docker)

O Postgres **não** fica aberto na internet. No VPS ele escuta só em `127.0.0.1:5434`. O DBeaver no seu PC usa o **túnel SSH embutido**.

No desenvolvimento local (`docker-compose.dev.yml`) o banco já está em `localhost:5432`: conecte direto, **sem** SSH.

### 9.1) No servidor — porta só em localhost

O `docker-compose.yml` de produção publica:

```yaml
    ports:
      - "127.0.0.1:5434:5432"
```

Portas dos bancos no VPS: auther `5432`, helper `5433`, tasker `5434`, sistemaponto `5435`. Confirme:

```bash
cd /opt/tasker
docker compose up -d tasker-db
docker port tasker-db
# esperado: 127.0.0.1:5434->5432/tcp
ss -tlnp | grep 5434
```

Teste no próprio servidor:

```bash
docker run --rm --network host postgres:16-alpine \
  psql "postgresql://tasker:tasker@127.0.0.1:5434/tasker" -c 'SELECT 1'
```

Deve retornar `1`.

### 9.2) No DBeaver (produção via SSH)

Não precisa deixar `ssh -L` aberto no terminal.

Nova conexão → PostgreSQL.

**Aba Principal**

| Campo | Valor |
|--------|--------|
| Host | `127.0.0.1` |
| Port | `5434` |
| Database | `tasker` |
| User | `tasker` |
| Password | `tasker` (ou a senha que você tiver trocado no Compose) |

Host e porta são os do **servidor** (destino do túnel), não o IP público do VPS.

**Aba SSH** (ative em `+ SSH, SSL, ...` se não aparecer)

| Campo | Valor |
|--------|--------|
| Usar túnel SSH | ligado |
| Host/IP | IP público do VPS |
| Port | `22` |
| User | usuário SSH do VPS (ex.: `root`) |
| Autenticação | Chave pública → arquivo **privado** `C:\Users\<SEU_USUARIO>\.ssh\id_ed25519` (sem `.pub`), **ou** senha SSH |

Clique em **Configuração de túnel de teste** → deve aparecer `Connected!`.

**Aba SSL** → modo `disable`.

Depois: **Testar conexão**.

### 9.3) Fluxo (produção)

```text
DBeaver (PC)
  → SSH → VPS
  → 127.0.0.1:5434 no servidor
  → container tasker-db:5432
```

### 9.4) DBeaver no desenvolvimento local

Sem túnel SSH.

| Campo | Valor |
|--------|--------|
| Host | `127.0.0.1` |
| Port | `5432` |
| Database | `tasker` |
| User / Password | `tasker` / `tasker` |
| SSH | desligado |
| SSL | `disable` |

### 9.5) Problemas comuns

| Sintoma | Causa típica |
|---------|----------------|
| Senha inválida em `127.0.0.1:5432` no VPS | A 5432 é do auther; o Tasker é **5434** |
| “A tentativa de conexão falhou” | Porta `5434` não publicada — `docker compose up -d` depois do `ports` |
| Túnel SSH falha | Chave/senha SSH; teste só o botão de túnel primeiro |
| Host `localhost` no Windows | Prefira `127.0.0.1` (IPv6) |

---

## 10) Segurança (resumo)

- Nunca commitar `backend/.env` nem `JWT_SECRET_KEY`.
- API e web: sem porta publicada no host; só o Caddy na rede Docker.
- Postgres: no máximo `127.0.0.1:<porta>` — nunca `0.0.0.0:5432` na internet.
- Cada `create_admin` cria uma organização isolada. Admins não listam usuários de outras organizações.

---

## Notas operacionais

- Rede: `zioncor-prod_zioncor`
- Volumes: `pgdata`, `uploads`
- Containers: `tasker-db`, `tasker-api`, `tasker-web`
- Setup local de desenvolvimento: [README.md](../README.md)
