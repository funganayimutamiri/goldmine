"""Drop marketing suite tables (leads, campaigns, analytics events)

Revision ID: 002
Revises: 001
Create Date: 2026-11-24

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '002'
down_revision: Union[str, None] = '001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_table('analytics_events')
    op.drop_table('campaigns')
    op.drop_table('leads')


def downgrade() -> None:
    op.create_table(
        'leads',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False),
        sa.Column('name', sa.String(255)),
        sa.Column('email', sa.String(255)),
        sa.Column('username', sa.String(255)),
        sa.Column('platform', sa.String(50), nullable=False),
        sa.Column('profile_url', sa.Text()),
        sa.Column('engagement_score', sa.Integer(), default=0),
        sa.Column('status', sa.String(50), default='new'),
        sa.Column('tags', postgresql.JSONB(), server_default='[]'),
        sa.Column('notes', sa.Text()),
        sa.Column('custom_fields', postgresql.JSONB()),
        sa.Column('metadata_json', postgresql.JSONB()),
        sa.Column('discovered_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('last_contacted_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_leads_project_id', 'leads', ['project_id'])
    op.create_index('ix_leads_platform', 'leads', ['platform'])
    op.create_index('ix_leads_status', 'leads', ['status'])

    op.create_table(
        'campaigns',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('description', sa.Text()),
        sa.Column('channel', sa.String(50), nullable=False),
        sa.Column('status', sa.String(50), default='draft'),
        sa.Column('lead_ids', postgresql.JSONB(), server_default='[]'),
        sa.Column('template_id', sa.String(255)),
        sa.Column('sequence_steps', postgresql.JSONB()),
        sa.Column('settings', postgresql.JSONB()),
        sa.Column('metadata_json', postgresql.JSONB()),
        sa.Column('scheduled_at', sa.DateTime(timezone=True)),
        sa.Column('started_at', sa.DateTime(timezone=True)),
        sa.Column('completed_at', sa.DateTime(timezone=True)),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('ix_campaigns_project_id', 'campaigns', ['project_id'])
    op.create_index('ix_campaigns_status', 'campaigns', ['status'])

    op.create_table(
        'analytics_events',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False),
        sa.Column('event_type', sa.String(100), nullable=False),
        sa.Column('campaign_id', postgresql.UUID(as_uuid=True)),
        sa.Column('lead_id', postgresql.UUID(as_uuid=True)),
        sa.Column('metadata_json', postgresql.JSONB()),
        sa.Column('timestamp', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('ix_analytics_project_id', 'analytics_events', ['project_id'])
    op.create_index('ix_analytics_event_type', 'analytics_events', ['event_type'])
    op.create_index('ix_analytics_timestamp', 'analytics_events', ['timestamp'])
