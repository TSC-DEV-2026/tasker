from __future__ import annotations

import argparse
import sys

from app.db.session import SessionLocal
from app.services.auth_service import AuthService


def main() -> None:
    parser = argparse.ArgumentParser(description="Cria o primeiro administrador do Tasker.")
    parser.add_argument("--name", help="Nome completo")
    parser.add_argument("--cpf", help="CPF (login no Auther)")
    parser.add_argument("--email", help="E-mail (só se a pessoa ainda não existir no Auther)")
    parser.add_argument("--organization", help="Nome da organização")
    args = parser.parse_args()

    name = args.name or input("Nome: ").strip()
    cpf = args.cpf or input("CPF: ").strip()
    email = args.email
    organization = args.organization
    if organization is None and not args.name:
        organization = input("Organização (Enter para gerar automaticamente): ").strip() or None

    if not name or not cpf:
        print("Nome e CPF são obrigatórios.", file=sys.stderr)
        sys.exit(1)

    db = SessionLocal()
    try:
        user = AuthService(db).create_admin(
            name=name,
            cpf=cpf,
            email=email,
            organization_name=organization,
        )
        print(f"Administrador criado: {user.name} ({user.id}) na organização {user.organization_id}")
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()
