import { useNavigate, Link } from 'react-router-dom';
import { DollarSign, TrendingUp, Users, UserPlus, Trophy, Clock, Phone, Mail, MessageSquare, Calendar, Video, Target, MapPin, Award } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Badge from '../components/Badge';
import { DEAL_STAGES, LEAD_STAGES } from '../services/storage';
import { formatCurrency, formatDate, formatRelativeTime, cleanName } from '../utils/helpers';

const activityIcons = {
  'Call': Phone,
  'Email': Mail,
  'Meeting': Calendar,
  'Note': MessageSquare,
  'Demo': Video,
  'Follow-up': Calendar,
};

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    accounts,
    leads,
    companies,
    deals,
    getPipelineMetrics,
    getBudgetPacing,
    getRecentActivities,
    filterByMarket,
    settings,
    teamMembers,
    getQuotaProgress,
  } = useData();

  const filteredDeals = filterByMarket(deals);
  const filteredLeads = filterByMarket(leads);
  const filteredAccounts = filterByMarket(accounts);

  const metrics = getPipelineMetrics(settings.selectedMarket !== 'all' ? settings.selectedMarket : null);
  const budgetPacing = getBudgetPacing(settings.selectedMarket !== 'all' ? settings.selectedMarket : null, 'month');
  const recentActivities = getRecentActivities(5);

  const openStages = ['1 Initial Contact', '2 Consideration', '3 Proposal Presented'];
  const pendingStages = ['4 Contract Expected'];
  const openDeals = filteredDeals.filter(d => openStages.includes(d.stage));
  const pendingDeals = filteredDeals.filter(d => pendingStages.includes(d.stage));

  // Active leads (not converted or disqualified)
  const activeLeads = filteredLeads.filter(l => !['Converted', 'Disqualified'].includes(l.stage));

  const getDisplayName = (deal) => {
    if (deal.accountId) {
      const account = accounts.find(a => a.id === deal.accountId);
      if (account) return cleanName(account.name);
    }
    if (deal.companyId) {
      const company = companies.find(c => c.id === deal.companyId);
      if (company) return cleanName(company.name);
    }
    return 'Unknown';
  };

  const getAccountName = (accountId) => {
    const account = accounts.find(a => a.id === accountId);
    return account ? account.name : null;
  };

  const getLeadName = (leadId) => {
    const lead = leads.find(l => l.id === leadId);
    return lead ? lead.name : null;
  };

  const getDealInfo = (dealId) => {
    const deal = deals.find(d => d.id === dealId);
    if (!deal) return null;
    return {
      id: deal.id,
      name: getDisplayName(deal),
    };
  };

  // Calculate budget pacing percentage
  const pacingPercent = budgetPacing.budgetAmount > 0
    ? Math.round((budgetPacing.actualRevenue / budgetPacing.budgetAmount) * 100)
    : 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Dashboard
          {settings.selectedMarket !== 'all' && (
            <span className="text-muted" style={{ fontSize: 14, marginLeft: 8 }}>
              ({settings.selectedMarket})
            </span>
          )}
        </h1>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Open Pipeline</span>
            <div className="stat-icon blue">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="stat-value">{formatCurrency(metrics.openPipelineValue)}</div>
          <div className="stat-meta">{metrics.openDealsCount} deals</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Pending Orders</span>
            <div className="stat-icon yellow">
              <Clock size={20} />
            </div>
          </div>
          <div className="stat-value">{formatCurrency(metrics.pendingValue)}</div>
          <div className="stat-meta">{metrics.pendingDealsCount} orders</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Won This Period</span>
            <div className="stat-icon green">
              <Trophy size={20} />
            </div>
          </div>
          <div className="stat-value">{formatCurrency(metrics.totalWonValue)}</div>
          <div className="stat-meta">{metrics.wonDealsCount} deals</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Active Leads</span>
            <div className="stat-icon purple">
              <UserPlus size={20} />
            </div>
          </div>
          <div className="stat-value">{activeLeads.length}</div>
          <div className="stat-meta">{filteredAccounts.length} accounts</div>
        </div>
      </div>

      {/* Budget Pacing Bar */}
      {budgetPacing.budgetAmount > 0 && (
        <Card className="mb-4">
          <CardBody style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Target size={18} color="var(--primary)" />
                <span style={{ fontWeight: 600 }}>Budget Pacing</span>
              </div>
              <span style={{
                fontWeight: 600,
                color: pacingPercent >= 100 ? 'var(--success)' : pacingPercent >= 75 ? 'var(--warning)' : 'var(--primary)',
              }}>
                {pacingPercent}%
              </span>
            </div>
            <div style={{
              width: '100%',
              height: 12,
              background: 'var(--gray-200)',
              borderRadius: 6,
              overflow: 'hidden',
              position: 'relative',
            }}>
              <div style={{
                width: `${Math.min(pacingPercent, 100)}%`,
                height: '100%',
                background: pacingPercent >= 100 ? 'var(--success)' : pacingPercent >= 75 ? 'var(--warning)' : 'var(--primary)',
                borderRadius: 6,
              }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
              <span>{formatCurrency(budgetPacing.actualRevenue)} actual</span>
              <span>{formatCurrency(budgetPacing.budgetAmount)} budget</span>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Rep Quota Progress */}
      {teamMembers.length > 0 && (
        <Card className="mb-4">
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={18} color="var(--primary)" />
              <h3>Quota Progress</h3>
            </div>
            <Link to="/settings" className="activity-link">Manage Quotas</Link>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gap: 16 }}>
              {teamMembers.slice(0, 5).map(member => {
                const progress = getQuotaProgress(member.id, 'monthly');
                if (!progress.target) return null;
                return (
                  <div key={member.id} className="quota-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar small">
                          {member.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500 }}>{member.name}</span>
                      </div>
                      <span style={{
                        fontWeight: 600,
                        fontSize: 14,
                        color: progress.percentage >= 100 ? 'var(--success)' : progress.percentage >= 75 ? 'var(--warning)' : 'var(--gray-600)',
                      }}>
                        {progress.percentage}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${Math.min(progress.percentage, 100)}%`,
                          background: progress.percentage >= 100 ? 'var(--success)' : progress.percentage >= 75 ? 'var(--warning)' : 'var(--primary)',
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--gray-500)' }}>
                      <span>{formatCurrency(progress.achieved)}</span>
                      <span>{formatCurrency(progress.target)}</span>
                    </div>
                  </div>
                );
              })}
              {teamMembers.filter(m => getQuotaProgress(m.id, 'monthly').target > 0).length === 0 && (
                <p className="text-muted">No quotas set. <Link to="/settings">Set up quotas</Link></p>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      <div className="detail-grid">
        <div>
          {/* Pipeline Kanban */}
          <Card className="mb-6">
            <CardHeader>
              <h3>Pipeline Overview</h3>
              <Link to="/deals" className="activity-link">View All</Link>
            </CardHeader>
            <CardBody style={{ padding: 0 }}>
              <div className="kanban-board" style={{ padding: 16 }}>
                {openStages.map(stage => {
                  const stageDeals = filteredDeals.filter(d => d.stage === stage);
                  const stageValue = stageDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);
                  return (
                    <div key={stage} className="kanban-column" style={{ flex: '1 1 200px', minWidth: 200, maxHeight: 400 }}>
                      <div className="kanban-header">
                        <div>
                          <div className="kanban-title">{stage}</div>
                          <div className="kanban-value">{formatCurrency(stageValue)}</div>
                        </div>
                        <span className="kanban-count">{stageDeals.length}</span>
                      </div>
                      <div className="kanban-cards">
                        {stageDeals.slice(0, 3).map(deal => (
                          <div
                            key={deal.id}
                            className="kanban-card"
                            onClick={() => navigate(`/deals/${deal.id}`)}
                          >
                            <div className="kanban-card-company">
                              {getDisplayName(deal)}
                            </div>
                            <div className="kanban-card-value">
                              {formatCurrency(deal.value)}
                            </div>
                            <div className="kanban-card-meta">
                              <span className="kanban-card-product">{deal.product}</span>
                              {deal.market && (
                                <span className="kanban-card-market">{deal.market}</span>
                              )}
                            </div>
                          </div>
                        ))}
                        {stageDeals.length > 3 && (
                          <div className="text-muted text-small" style={{ textAlign: 'center', padding: 8 }}>
                            +{stageDeals.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          {/* Pending Orders */}
          <Card className="mb-6">
            <CardHeader>
              <h3>Pending Orders</h3>
              <Link to="/pending" className="activity-link">View All</Link>
            </CardHeader>
            <CardBody>
              {pendingDeals.length === 0 ? (
                <p className="text-muted">No pending orders.</p>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Account</th>
                        <th>Value</th>
                        <th>Stage</th>
                        <th>Flight Dates</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingDeals
                        .sort((a, b) => {
                          if (a.flightStartDate && b.flightStartDate) {
                            return new Date(a.flightStartDate) - new Date(b.flightStartDate);
                          }
                          return 0;
                        })
                        .slice(0, 5)
                        .map(deal => (
                          <tr
                            key={deal.id}
                            className="table-row-clickable"
                            onClick={() => navigate(`/deals/${deal.id}`)}
                          >
                            <td>{getDisplayName(deal)}</td>
                            <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{formatCurrency(deal.value)}</td>
                            <td>
                              <Badge variant="purple">
                                {deal.stage}
                              </Badge>
                            </td>
                            <td style={{ fontSize: 13 }}>
                              {deal.flightStartDate || deal.flightEndDate ? (
                                <>
                                  {deal.flightStartDate ? formatDate(deal.flightStartDate) : '—'}
                                  {' → '}
                                  {deal.flightEndDate ? formatDate(deal.flightEndDate) : '—'}
                                </>
                              ) : '—'}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Active Leads */}
          <Card>
            <CardHeader>
              <h3>Active Leads</h3>
              <Link to="/leads" className="activity-link">View All</Link>
            </CardHeader>
            <CardBody>
              {activeLeads.length === 0 ? (
                <p className="text-muted">No active leads.</p>
              ) : (
                <div className="list-grid" style={{ gap: 8 }}>
                  {activeLeads.slice(0, 4).map(lead => (
                    <div
                      key={lead.id}
                      className="list-item-card"
                      onClick={() => navigate(`/leads/${lead.id}`)}
                      style={{ padding: 12, cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                          <div style={{ fontWeight: 500 }}>{lead.name}</div>
                          {lead.company && (
                            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{lead.company}</div>
                          )}
                        </div>
                        <Badge variant={
                          lead.stage === 'New' ? 'blue' :
                          lead.stage === 'Contacted' ? 'cyan' :
                          lead.stage === 'Qualified' ? 'yellow' : 'gray'
                        }>
                          {lead.stage}
                        </Badge>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>
                        {lead.source && <span>via {lead.source}</span>}
                        {lead.market && <span style={{ marginLeft: 8 }}>{lead.market}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div>
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <h3>Recent Activity</h3>
              <Link to="/activities" className="activity-link">View All</Link>
            </CardHeader>
            <CardBody>
              {recentActivities.length === 0 ? (
                <p className="text-muted">No recent activity.</p>
              ) : (
                <div className="activity-timeline">
                  {recentActivities.map(activity => {
                    const Icon = activityIcons[activity.type] || MessageSquare;
                    const accountName = activity.accountId ? getAccountName(activity.accountId) : null;
                    const leadName = activity.leadId ? getLeadName(activity.leadId) : null;
                    const dealInfo = activity.dealId ? getDealInfo(activity.dealId) : null;

                    return (
                      <div key={activity.id} className="activity-item">
                        <div className={`activity-icon ${activity.type.toLowerCase().replace('-', '')}`}>
                          <Icon size={16} />
                        </div>
                        <div className="activity-content">
                          <div className="activity-header">
                            <span className="activity-type">{activity.type}</span>
                            <span className="activity-time">
                              {formatRelativeTime(activity.createdAt)}
                            </span>
                          </div>
                          <p className="activity-text" style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: '100%',
                          }}>
                            {activity.notes}
                          </p>
                          <div className="activity-meta">
                            {accountName && (
                              <Link
                                to={`/accounts/${activity.accountId}`}
                                className="activity-link"
                              >
                                {accountName}
                              </Link>
                            )}
                            {leadName && (
                              <Link
                                to={`/leads/${activity.leadId}`}
                                className="activity-link"
                              >
                                {leadName}
                              </Link>
                            )}
                            {dealInfo && (
                              <Link
                                to={`/deals/${dealInfo.id}`}
                                className="activity-link"
                              >
                                {dealInfo.name}
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-4">
            <CardHeader>
              <h3>Quick Stats</h3>
            </CardHeader>
            <CardBody>
              <div className="info-item mb-3">
                <span className="info-label">Total Accounts</span>
                <span className="info-value" style={{ fontSize: 20, fontWeight: 600 }}>
                  {filteredAccounts.length}
                </span>
              </div>
              <div className="info-item mb-3">
                <span className="info-label">Active Leads</span>
                <span className="info-value" style={{ fontSize: 20, fontWeight: 600 }}>
                  {activeLeads.length}
                </span>
              </div>
              <div className="info-item mb-3">
                <span className="info-label">Deals Won</span>
                <span className="info-value" style={{ fontSize: 20, fontWeight: 600, color: 'var(--success)' }}>
                  {metrics.wonDealsCount}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Total Won Value</span>
                <span className="info-value" style={{ fontSize: 20, fontWeight: 600, color: 'var(--success)' }}>
                  {formatCurrency(metrics.totalWonValue)}
                </span>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
