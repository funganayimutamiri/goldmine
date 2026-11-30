"""Add system_hash to prompt_cache so similarity matches stay within one prompt

Revision ID: 003
Revises: 002
Create Date: 2026-11-30

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '003'
down_revision: Union[str, None] = '002'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Existing rows stay NULL and are never returned by similarity lookups
    op.add_column('prompt_cache', sa.Column('system_hash', sa.String(64), nullable=True))
    op.create_index('ix_prompt_cache_system_hash', 'prompt_cache', ['system_hash'])


def downgrade() -> None:
    op.drop_index('ix_prompt_cache_system_hash', table_name='prompt_cache')
    op.drop_column('prompt_cache', 'system_hash')
