# Log — login do Tasker alinhado ao Helper

**Data:** 2026-12-07  
**Sessão:** ajuste visual

---

## ✅ O que foi feito

- Padding do card público igual ao Helper (`p-6` no header, `p-6 pt-0` no conteúdo, sem gap extra)
- Formulário de login com `space-y-4` / `space-y-2` e `Label` + `Input`, como no Helper
- Placeholder mais claro (`#9ca3af`), no tom do Helper
- Campos e botão com altura fixa `h-10`
- Mesmo padrão nas telas Esqueci a senha e Definir senha

## ✏️ Arquivos modificados

- `frontend/src/components/PublicFrame.tsx`
- `frontend/src/pages/Login/LoginPage.tsx`
- `frontend/src/pages/ForgotPassword/ForgotPasswordPage.tsx`
- `frontend/src/pages/ResetPassword/ResetPasswordPage.tsx`
- `frontend/src/components/ui/input.tsx`

## 🧪 Verificação

- Abrir `/login` no Tasker e comparar com o Helper: padding, placeholder e espaçamento
