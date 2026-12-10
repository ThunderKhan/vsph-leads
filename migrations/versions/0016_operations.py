from alembic import op
import sqlalchemy as sa

revision = '0016_operations'
down_revision = '0015_knowledge_versioning'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('campaign_schedules',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('campaign_id', sa.String(36), nullable=False),
        sa.Column('campaign_revision', sa.Integer(), nullable=False),
        sa.Column('timezone', sa.String(64), nullable=False),
        sa.Column('recurrence', sa.String(64), nullable=False),
        sa.Column('status', sa.String(20), nullable=False),
        sa.Column('last_due', sa.String(40), nullable=True),
        sa.Column('next_due', sa.String(40), nullable=True),
        sa.Column('missed_policy', sa.String(20), nullable=False),
        sa.Column('last_outcome', sa.String(20), nullable=True),
        sa.Column('created_at', sa.String(40), nullable=False),
        sa.Column('updated_at', sa.String(40), nullable=False),
    )
    op.create_index('ix_campaign_schedules_next_due',
                    'campaign_schedules', ['status', 'next_due'])
    op.create_index('ix_campaign_schedules_campaign',
                    'campaign_schedules', ['campaign_id'])


def downgrade():
    raise RuntimeError('Destructive downgrade is not supported; restore a reviewed backup')
