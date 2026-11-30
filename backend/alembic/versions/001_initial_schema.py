"""Initial schema - all core tables

Revision ID: 001
Revises:
Create Date: 2026-02-26

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Enable pgvector extension
    op.execute('CREATE EXTENSION IF NOT EXISTS vector')

    # Users
    op.create_table(
        'users',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('email', sa.String(255), unique=True, nullable=False),
        sa.Column('name', sa.String(255)),
        sa.Column('avatar_url', sa.Text()),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    # Projects
    op.create_table(
        'projects',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('current_step', sa.Integer(), default=0),
        sa.Column('status', sa.String(50), default='active'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('ix_projects_user_id', 'projects', ['user_id'])

    # Project Data (wizard steps)
    op.create_table(
        'project_data',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False),
        sa.Column('step', sa.Integer(), nullable=False),
        sa.Column('data_json', postgresql.JSONB(), nullable=False, server_default='{}'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('ix_project_data_project_step', 'project_data', ['project_id', 'step'], unique=True)

    # Jobs
    op.create_table(
        'jobs',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('projects.id', ondelete='SET NULL')),
        sa.Column('type', sa.String(100), nullable=False),
        sa.Column('status', sa.String(50), default='pending'),
        sa.Column('result_json', postgresql.JSONB()),
        sa.Column('error', sa.Text()),
        sa.Column('progress', sa.Integer(), default=0),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('completed_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_jobs_status', 'jobs', ['status'])
    op.create_index('ix_jobs_project_id', 'jobs', ['project_id'])

    # Leads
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

    # Campaigns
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

    # Analytics Events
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

    # Prompt Cache (with pgvector)
    op.create_table(
        'prompt_cache',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('prompt_hash', sa.String(64), unique=True, nullable=False),
        sa.Column('prompt_text', sa.Text(), nullable=False),
        sa.Column('embedding', sa.Column('embedding', sa.Text())),  # pgvector handled separately
        sa.Column('response_text', sa.Text(), nullable=False),
        sa.Column('model', sa.String(100), nullable=False),
        sa.Column('tokens_used', sa.Integer(), default=0),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    # Add vector column with raw SQL (Alembic doesn't natively support pgvector)
    op.execute('ALTER TABLE prompt_cache DROP COLUMN IF EXISTS embedding')
    op.execute('ALTER TABLE prompt_cache ADD COLUMN embedding vector(1536)')
    op.create_index('ix_prompt_cache_hash', 'prompt_cache', ['prompt_hash'])

    # Pipeline Runs
    op.create_table(
        'pipeline_runs',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False),
        sa.Column('status', sa.String(50), default='pending'),
        sa.Column('config_json', postgresql.JSONB()),
        sa.Column('cost_usd', sa.Float(), default=0.0),
        sa.Column('started_at', sa.DateTime(timezone=True)),
        sa.Column('completed_at', sa.DateTime(timezone=True)),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('ix_pipeline_runs_project_id', 'pipeline_runs', ['project_id'])
    op.create_index('ix_pipeline_runs_status', 'pipeline_runs', ['status'])

    # Pipeline Node Runs
    op.create_table(
        'pipeline_node_runs',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('pipeline_run_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('pipeline_runs.id', ondelete='CASCADE'), nullable=False),
        sa.Column('node_name', sa.String(100), nullable=False),
        sa.Column('status', sa.String(50), default='pending'),
        sa.Column('input_hash', sa.String(64)),
        sa.Column('input_json', postgresql.JSONB()),
        sa.Column('output_json', postgresql.JSONB()),
        sa.Column('error', sa.Text()),
        sa.Column('strategy_used', sa.String(100)),
        sa.Column('model_used', sa.String(100)),
        sa.Column('tokens_used', sa.Integer(), default=0),
        sa.Column('cost_usd', sa.Float(), default=0.0),
        sa.Column('started_at', sa.DateTime(timezone=True)),
        sa.Column('completed_at', sa.DateTime(timezone=True)),
    )
    op.create_index('ix_node_runs_pipeline_id', 'pipeline_node_runs', ['pipeline_run_id'])
    op.create_index('ix_node_runs_node_name', 'pipeline_node_runs', ['node_name'])

    # Prompt Versions (A/B testing)
    op.create_table(
        'prompt_versions',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('prompt_key', sa.String(100), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('system_prompt', sa.Text(), nullable=False),
        sa.Column('is_active', sa.Boolean(), default=False),
        sa.Column('fitness_score', sa.Float(), default=0.0),
        sa.Column('usage_count', sa.Integer(), default=0),
        sa.Column('success_count', sa.Integer(), default=0),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('ix_prompt_versions_key', 'prompt_versions', ['prompt_key'])
    op.create_index('ix_prompt_versions_active', 'prompt_versions', ['prompt_key', 'is_active'])

    # Insert placeholder user for pre-auth development
    op.execute("""
        INSERT INTO users (id, email, name)
        VALUES ('00000000-0000-0000-0000-000000000000', 'dev@goldmine.local', 'Dev User')
        ON CONFLICT (id) DO NOTHING
    """)


def downgrade() -> None:
    op.drop_table('prompt_versions')
    op.drop_table('pipeline_node_runs')
    op.drop_table('pipeline_runs')
    op.drop_table('prompt_cache')
    op.drop_table('analytics_events')
    op.drop_table('campaigns')
    op.drop_table('leads')
    op.drop_table('jobs')
    op.drop_table('project_data')
    op.drop_table('projects')
    op.drop_table('users')
    op.execute('DROP EXTENSION IF EXISTS vector')
