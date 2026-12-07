from alembic import op
import sqlalchemy as sa

revision = "005_user_cpf"
down_revision = "004_general_channel"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("cpf", sa.String(length=11), nullable=True))
    op.add_column("users", sa.Column("person_id", sa.Integer(), nullable=True))
    op.add_column("users", sa.Column("auth_version", sa.Integer(), nullable=True))
    op.add_column(
        "users",
        sa.Column("token_version", sa.Integer(), nullable=False, server_default="0"),
    )
    op.create_index("ix_users_cpf", "users", ["cpf"], unique=True)
    op.create_unique_constraint("uq_users_person_id", "users", ["person_id"])
    op.alter_column("users", "username", existing_type=sa.String(length=80), nullable=True)
    op.alter_column("users", "password_hash", existing_type=sa.String(length=255), nullable=True)
    # A senha passa a ser do Auther: as sessões abertas com a senha local deixam de valer.
    op.execute("UPDATE refresh_tokens SET revoked_at = now() WHERE revoked_at IS NULL")


def downgrade() -> None:
    op.execute("UPDATE users SET username = COALESCE(username, 'user_' || id::text)")
    op.execute("UPDATE users SET password_hash = COALESCE(password_hash, '')")
    op.alter_column("users", "password_hash", existing_type=sa.String(length=255), nullable=False)
    op.alter_column("users", "username", existing_type=sa.String(length=80), nullable=False)
    op.drop_constraint("uq_users_person_id", "users", type_="unique")
    op.drop_index("ix_users_cpf", table_name="users")
    op.drop_column("users", "token_version")
    op.drop_column("users", "auth_version")
    op.drop_column("users", "person_id")
    op.drop_column("users", "cpf")
