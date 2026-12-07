from alembic import op
import sqlalchemy as sa

revision = "006_drop_local_login"
down_revision = "005_user_cpf"
branch_labels = None
depends_on = None


def upgrade() -> None:
    missing = op.get_bind().execute(sa.text("SELECT count(*) FROM users WHERE cpf IS NULL")).scalar()
    if missing:
        raise RuntimeError(
            f"{missing} usuário(s) sem CPF. Preencha users.cpf antes de remover o login local."
        )
    op.alter_column("users", "cpf", existing_type=sa.String(length=11), nullable=False)
    op.drop_index("ix_users_username", table_name="users")
    op.drop_column("users", "username")
    op.drop_column("users", "password_hash")


def downgrade() -> None:
    op.add_column("users", sa.Column("password_hash", sa.String(length=255), nullable=True))
    op.add_column("users", sa.Column("username", sa.String(length=80), nullable=True))
    op.execute("UPDATE users SET username = cpf")
    op.create_index("ix_users_username", "users", ["username"], unique=True)
    op.alter_column("users", "cpf", existing_type=sa.String(length=11), nullable=True)
