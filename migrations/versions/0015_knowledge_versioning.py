from alembic import op
import sqlalchemy as sa

revision = '0015_knowledge_versioning'
down_revision = '0014_campaign_browser'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('knowledge_versions',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('kind', sa.String(40), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        sa.Column('content_json', sa.Text(), nullable=False),
        sa.Column('content_schema', sa.String(120), nullable=False),
        sa.Column('digest', sa.String(120), nullable=False),
        sa.Column('approval_status', sa.String(20), nullable=False),
        sa.Column('operator', sa.String(80), nullable=False),
        sa.Column('created_at', sa.String(40), nullable=False),
        sa.Column('approved_at', sa.String(40), nullable=True),
        sa.UniqueConstraint('kind', 'version', name='knowledge_version_unique'))
    op.create_index('ix_knowledge_versions_kind_version',
                    'knowledge_versions', ['kind', 'version'])
    op.create_index('ix_knowledge_versions_kind_status',
                    'knowledge_versions', ['kind', 'approval_status'])


def downgrade():
    raise RuntimeError('Destructive downgrade is not supported; restore a reviewed backup')
