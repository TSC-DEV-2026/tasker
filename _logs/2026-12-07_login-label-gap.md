# Log — espaçamento do login igual ao Helper

**Data:** 2026-12-07  
**Sessão:** ajuste visual

---

## ✅ O que foi feito

- Formulários públicos voltam a usar `space-y-4` / `space-y-2`, como no Helper
- No Tailwind v4 o `space-y` se comporta diferente; nas telas públicas (`.auth-space`) a margem vai no irmão seguinte, no modo do Helper (v3)
- Label de auth com as mesmas classes do Helper (`text-sm font-medium`)

## ✏️ Arquivos modificados

- `frontend/src/pages/Login/LoginPage.tsx`
- `frontend/src/pages/ForgotPassword/ForgotPasswordPage.tsx`
- `frontend/src/pages/ResetPassword/ResetPasswordPage.tsx`
- `frontend/src/components/auth/label.tsx`
- `frontend/src/components/auth/card.tsx`
- `frontend/src/index.css`

## 🧪 Verificação

- Estrutura do JSX alinhada ao Helper
- Gap label→input conferido no browser local antes da PR
