# Log — gap entre label e input no login

**Data:** 2026-12-07  
**Sessão:** ajuste visual

---

## ✅ O que foi feito

- No Tailwind v4, `space-y-*` aplica margem no fim do filho; em `label` inline isso quase não abre espaço
- Medição local: gap label→input era ~2px; no Helper (v3) fica 8px
- Troca para `flex flex-col gap-2` / `gap-4` e label `block`
- Conferido no browser local: gap CPF e Senha = 8px

## ✏️ Arquivos modificados

- `frontend/src/components/auth/label.tsx`
- `frontend/src/pages/Login/LoginPage.tsx`
- `frontend/src/pages/ForgotPassword/ForgotPasswordPage.tsx`
- `frontend/src/pages/ResetPassword/ResetPasswordPage.tsx`

## 🧪 Verificação

- API local `8002` e site `5175` no ar
- Gap medido no DevTools: 8px em CPF e Senha
