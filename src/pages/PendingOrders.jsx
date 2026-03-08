import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, DollarSign, Calendar, CheckCircle, MapPin } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card } from '../components/Card';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { PENDING_STAGES } from '../services/storage';
import { formatCurrency, formatDate, searchFilter, cleanName } from '../utils/helpers';

const stageColors = {
  '4 Contract Expected': 'purple',
};

export default function PendingOrders() {
  const navigate = useNavigate();
  const { deals, accounts, companies, filterByMarket, settings } = useData();
  const [search, setSearch] = useState('');
  const [filterStage, setFilterStage] = useState('all');

  const pendingDeals = useMemo(() => {
    let result = filterByMarket(deals).filter(d => PENDING_STAGES.includes(d.stage));
    result = searchFilter(result, search, ['product', 'owner', 'market']);

    if (filterStage !== 'all') {
      result = result.filter(d => d.stage === filterStage);
    }

    // Sort by flight start date, then by close date
    return result.sort((a, b) => {
      if (a.flightStartDate && b.flightStartDate) {
        return new Date(a.flightStartDate) - new Date(b.flightStartDate);
      }
      if (a.flightStartDate) return -1;
      if (b.flightStartDate) return 1;
      return new Date(a.closeDate || 0) - new Date(b.closeDate || 0);
    });
  }, [deals, search, filterStage, filterByMarket]);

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

  // Calculate totals by stage
  const totals = useMemo(() => {
    return PENDING_STAGES.reduce((acc, stage) => {
      const stageDeals = pendingDeals.filter(d => d.stage === stage);
      acc[stage] = {
        count: stageDeals.length,
        value: stageDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0),
      };
      return acc;
    }, {});
  }, [pendingDeals]);

  const totalValue = pendingDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

  // Group deals by month based on flight start date
  const dealsByMonth = useMemo(() => {
    const grouped = {};
    pendingDeals.forEach(deal => {
      const date = deal.flightStartDate ? new Date(deal.flightStartDate) : null;
      const key = date
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        : 'No Flight Date';
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(deal);
    });
    return grouped;
  }, [pendingDeals]);

  const formatMonthKey = (key) => {
    if (key === 'No Flight Date') return key;
    const [year, month] = key.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Pending Orders
          {settings.selectedMarket !== 'all' && (
            <span className="text-muted" style={{ fontSize: 14, marginLeft: 8 }}>
              ({settings.selectedMarket})
            </span>
          )}
        </h1>
        <div className="page-actions">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search pending orders..."
          />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <div className="stat-card" style={{ padding: 12 }}>
          <div className="stat-label">Total Pending</div>
          <div className="stat-value" style={{ fontSize: 24, color: 'var(--primary)' }}>
            {formatCurrency(totalValue)}
          </div>
          <div className="stat-meta">{pendingDeals.length} orders</div>
        </div>
        {PENDING_STAGES.map(stage => (
          <div key={stage} className="stat-card" style={{ padding: 12 }}>
            <div className="stat-label">{stage}</div>
            <div className="stat-value" style={{ fontSize: 20 }}>
              {formatCurrency(totals[stage]?.value || 0)}
            </div>
            <div className="stat-meta">{totals[stage]?.count || 0} orders</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Stage:</label>
          <select value={filterStage} onChange={(e) => setFilterStage(e.target.value)}>
            <option value="all">All Pending</option>
            {PENDING_STAGES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {pendingDeals.length === 0 ? (
        <Card>
          <EmptyState
            icon={Clock}
            title="No pending orders"
            description="Deals in 4 Contract Expected stage will appear here."
          />
        </Card>
      ) : (
        <div>
          {Object.entries(dealsByMonth).sort(([a], [b]) => {
            if (a === 'No Flight Date') return 1;
            if (b === 'No Flight Date') return -1;
            return a.localeCompare(b);
          }).map(([monthKey, monthDeals]) => {
            const monthTotal = monthDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);
            return (
              <div key={monthKey} className="mb-6">
                <div className="section-header" style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                  paddingBottom: 8,
                  borderBottom: '1px solid var(--border-color)'
                }}>
                  <h3 style={{ margin: 0, fontSize: 16 }}>{formatMonthKey(monthKey)}</h3>
                  <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
                    {formatCurrency(monthTotal)}
                  </span>
                </div>
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Account/Company</th>
                        <th>Product</th>
                        <th>Value</th>
                        <th>Stage</th>
                        <th>Flight Dates</th>
                        <th>Market</th>
                        <th>Owner</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthDeals.map(deal => (
                        <tr
                          key={deal.id}
                          className="table-row-clickable"
                          onClick={() => navigate(`/deals/${deal.id}`)}
                        >
                          <td>
                            <div style={{ fontWeight: 500 }}>{getDisplayName(deal)}</div>
                          </td>
                          <td>{deal.product || '—'}</td>
                          <td style={{ fontWeight: 600, color: 'var(--primary)' }}>
                            {formatCurrency(deal.value)}
                          </td>
                          <td>
                            <Badge variant={stageColors[deal.stage] || 'gray'}>
                              {deal.stage}
                            </Badge>
                          </td>
                          <td>
                            {deal.flightStartDate || deal.flightEndDate ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                                <Calendar size={14} />
                                <span>
                                  {deal.flightStartDate ? formatDate(deal.flightStartDate) : '—'}
                                  {' → '}
                                  {deal.flightEndDate ? formatDate(deal.flightEndDate) : '—'}
                                </span>
                              </div>
                            ) : '—'}
                          </td>
                          <td>
                            {deal.market && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <MapPin size={14} />
                                {deal.market}
                              </div>
                            )}
                          </td>
                          <td>{deal.owner || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
