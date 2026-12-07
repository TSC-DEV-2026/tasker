# Log — avisos em toast e ajustes do cabeçalho

**Data:** 2026-12-07  
**Sessão:** ajuste visual

---

## ✅ O que foi feito

- Mensagens de erro, aviso e sucesso passam a aparecer em toast no canto inferior direito, igual ao helper
- Botão "Senha" do cabeçalho mostra a mãozinha ao passar o mouse
- Item "Dashboard" sai do menu; o nome "Tasker" já leva o administrador para o dashboard
- Campo de senha sem o ícone do olho
- Rótulos dos campos com o mesmo peso do helper (`font-medium`)
- Toasts de sucesso ao criar, editar e excluir projeto, cadastrar e editar usuário e trocar a senha

## 📁 Arquivos criados

- `frontend/src/store/toast.store.ts` — fila de toasts (máx. 4, somem em 4,5 s)
- `frontend/src/components/ui/toaster.tsx` — exibição dos toasts

## ✏️ Arquivos modificados

- `frontend/src/App.tsx` — monta o `Toaster`
- `frontend/src/layouts/AppLayout.tsx` — sem Dashboard no menu; cursor no botão Senha
- `frontend/src/components/PasswordField.tsx`, `components/Field.tsx` — sem olho; rótulo mais leve
- Páginas e diálogos (`Login`, `ForgotPassword`, `ResetPassword`, `Dashboard`, `Overview`, `Users`, `Project`, `ChatTab`, `TodoTab`, `ChangePasswordModal`, `EditProjectDialog`, `DeleteProjectDialog`) — alerta na tela trocado por toast

## 🗑️ Arquivos removidos

- `frontend/src/components/ErrorAlert.tsx` — substituído pelo toast

## 🔗 Dependências adicionadas

- —

## ⚠️ Decisões tomadas

- No tasker cada tela continua dona da mensagem de erro (os textos já eram específicos); o interceptor não mostra toast para não duplicar
- Avisos de cota de armazenamento usam o toast amarelo (aviso)

## 🐛 Problemas encontrados e soluções

- —

## 📌 Pendências / próximos passos

- Deploy do front no servidor depois do aceite do PR
