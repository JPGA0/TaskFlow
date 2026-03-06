"""add color to lists"""

revision = "20260305120000"
down_revision = "37ea9473af7a"
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa


def upgrade() -> None:
    op.add_column('lists', sa.Column('color', sa.String(length=32), nullable=True))


def downgrade() -> None:
    op.drop_column('lists', 'color')
