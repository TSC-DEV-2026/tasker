# Log — login copiado do Helper

**Data:** 2026-12-07  
**Sessão:** ajuste visual

---

## ✅ O que foi feito

- Telas públicas do Tasker passam a usar componentes de auth copiados do Helper (card, input, botão, label)
- Markup do login, esqueci a senha e definir senha iguais ao Helper
- Só mudam marca (Tasker), rotas e a lógica de login/toasts do Tasker

## ✏️ Arquivos modificados

- `frontend/src/components/auth/card.tsx` (novo)
- `frontend/src/components/auth/input.tsx` (novo)
- `frontend/src/components/auth/button.tsx` (novo)
- `frontend/src/components/auth/label.tsx` (novo)
- `frontend/src/components/PublicFrame.tsx`
- `frontend/src/pages/Login/LoginPage.tsx`
- `frontend/src/pages/ForgotPassword/ForgotPasswordPage.tsx`
- `frontend/src/pages/ResetPassword/ResetPasswordPage.tsx`

## 🧪 Verificação

- Comparar `/login` do Tasker com o Helper lado a lado
