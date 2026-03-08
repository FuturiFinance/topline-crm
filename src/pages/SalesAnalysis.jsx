import { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, DollarSign, Target, Users, MapPin, ArrowUp, ArrowDown, Printer } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { FormField, Input, Select } from '../components/FormField';
import { MARKETS } from '../services/storage';
import { formatCurrency } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function SalesAnalysis() {
  const {
    deals,
    budgets,
    addBudget,
    getPipelineMetrics,
    getBudgetPacing,
    getSalesAnalysis,
    filterByMarket,
    settings
  } = useData();

  const [viewBy, setViewBy] = useState('rep'); // 'rep' or 'market'
  const [period, setPeriod] = useState('month'); // 'month', 'quarter', 'year'
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [budgetData, setBudgetData] = useState({
    market: '',
    period: new Date().toISOString().slice(0, 7), // YYYY-MM format
    amount: '',
  });

  const filteredDeals = filterByMarket(deals);
  const metrics = getPipelineMetrics(settings.selectedMarket !== 'all' ? settings.selectedMarket : null);
  const budgetPacing = getBudgetPacing(settings.selectedMarket !== 'all' ? settings.selectedMarket : null, period);
  const salesAnalysis = getSalesAnalysis(period);

  // Calculate period dates
  const getPeriodDates = () => {
    const now = new Date();
    let start, end;

    if (period === 'month') {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (period === 'quarter') {
      const quarter = Math.floor(now.getMonth() / 3);
      start = new Date(now.getFullYear(), quarter * 3, 1);
      end = new Date(now.getFullYear(), (quarter + 1) * 3, 0);
    } else {
      start = new Date(now.getFullYear(), 0, 1);
      end = new Date(now.getFullYear(), 11, 31);
    }

    return { start, end };
  };

  const periodDates = getPeriodDates();

  // Get deals won in current period
  const wonDeals = useMemo(() => {
    return filteredDeals.filter(d => {
      if (d.stage !== 'Closed-Won') return false;
      const closeDate = new Date(d.closeDate || d.updatedAt);
      return closeDate >= periodDates.start && closeDate <= periodDates.end;
    });
  }, [filteredDeals, periodDates]);

  const totalWon = wonDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

  // Group by rep
  const byRep = useMemo(() => {
    const grouped = {};
    filteredDeals.forEach(deal => {
      const rep = deal.owner || 'Unassigned';
      if (!grouped[rep]) {
        grouped[rep] = {
          name: rep,
          openPipeline: 0,
          pending: 0,
          won: 0,
          lost: 0,
          deals: [],
        };
      }
      grouped[rep].deals.push(deal);

      if (['1 Initial Contact', '2 Consideration', '3 Proposal Presented'].includes(deal.stage)) {
        grouped[rep].openPipeline += parseFloat(deal.value) || 0;
      } else if (['4 Contract Expected'].includes(deal.stage)) {
        grouped[rep].pending += parseFloat(deal.value) || 0;
      } else if (deal.stage === 'Closed-Won') {
        const closeDate = new Date(deal.closeDate || deal.updatedAt);
        if (closeDate >= periodDates.start && closeDate <= periodDates.end) {
          grouped[rep].won += parseFloat(deal.value) || 0;
        }
      } else if (deal.stage === 'Closed-Lost') {
        grouped[rep].lost += parseFloat(deal.value) || 0;
      }
    });

    return Object.values(grouped).sort((a, b) => b.won - a.won);
  }, [filteredDeals, periodDates]);

  // Group by market
  const byMarket = useMemo(() => {
    const grouped = {};
    deals.forEach(deal => {
      const market = deal.market || 'No Market';
      if (!grouped[market]) {
        grouped[market] = {
          name: market,
          openPipeline: 0,
          pending: 0,
          won: 0,
          lost: 0,
          deals: [],
        };
      }
      grouped[market].deals.push(deal);

      if (['1 Initial Contact', '2 Consideration', '3 Proposal Presented'].includes(deal.stage)) {
        grouped[market].openPipeline += parseFloat(deal.value) || 0;
      } else if (['4 Contract Expected'].includes(deal.stage)) {
        grouped[market].pending += parseFloat(deal.value) || 0;
      } else if (deal.stage === 'Closed-Won') {
        const closeDate = new Date(deal.closeDate || deal.updatedAt);
        if (closeDate >= periodDates.start && closeDate <= periodDates.end) {
          grouped[market].won += parseFloat(deal.value) || 0;
        }
      } else if (deal.stage === 'Closed-Lost') {
        grouped[market].lost += parseFloat(deal.value) || 0;
      }
    });

    return Object.values(grouped).sort((a, b) => b.won - a.won);
  }, [deals, periodDates]);

  // YoY comparison data
  const yoyData = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const lastYear = currentYear - 1;

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map((month, index) => {
      // Current year revenue
      const currentYearDeals = deals.filter(d => {
        if (d.stage !== 'Closed-Won') return false;
        const closeDate = new Date(d.closeDate || d.updatedAt);
        return closeDate.getFullYear() === currentYear && closeDate.getMonth() === index;
      });
      const currentRevenue = currentYearDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

      // Last year revenue
      const lastYearDeals = deals.filter(d => {
        if (d.stage !== 'Closed-Won') return false;
        const closeDate = new Date(d.closeDate || d.updatedAt);
        return closeDate.getFullYear() === lastYear && closeDate.getMonth() === index;
      });
      const lastYearRevenue = lastYearDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

      return {
        month,
        [`${currentYear}`]: currentRevenue,
        [`${lastYear}`]: lastYearRevenue,
        change: lastYearRevenue > 0 ? Math.round(((currentRevenue - lastYearRevenue) / lastYearRevenue) * 100) : (currentRevenue > 0 ? 100 : 0),
      };
    });

    return { data, currentYear, lastYear };
  }, [deals]);

  // Calculate YTD totals for comparison
  const ytdComparison = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const lastYear = currentYear - 1;

    const currentYTD = deals.filter(d => {
      if (d.stage !== 'Closed-Won') return false;
      const closeDate = new Date(d.closeDate || d.updatedAt);
      return closeDate.getFullYear() === currentYear && closeDate.getMonth() <= currentMonth;
    }).reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

    const lastYTD = deals.filter(d => {
      if (d.stage !== 'Closed-Won') return false;
      const closeDate = new Date(d.closeDate || d.updatedAt);
      return closeDate.getFullYear() === lastYear && closeDate.getMonth() <= currentMonth;
    }).reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

    const change = lastYTD > 0 ? Math.round(((currentYTD - lastYTD) / lastYTD) * 100) : (currentYTD > 0 ? 100 : 0);

    return { currentYTD, lastYTD, change, currentYear, lastYear };
  }, [deals]);

  const handleAddBudget = (e) => {
    e.preventDefault();
    addBudget({
      ...budgetData,
      amount: parseFloat(budgetData.amount) || 0,
    });
    setShowBudgetModal(false);
    setBudgetData({
      market: '',
      period: new Date().toISOString().slice(0, 7),
      amount: '',
    });
  };

  const displayData = viewBy === 'rep' ? byRep : byMarket;

  // Calculate pacing percentage
  const pacingPercent = budgetPacing.budgetAmount > 0
    ? Math.round((budgetPacing.actualRevenue / budgetPacing.budgetAmount) * 100)
    : 0;

  const getPeriodLabel = () => {
    const now = new Date();
    if (period === 'month') {
      return now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    } else if (period === 'quarter') {
      const quarter = Math.floor(now.getMonth() / 3) + 1;
      return `Q${quarter} ${now.getFullYear()}`;
    } else {
      return now.getFullYear().toString();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Sales Analysis
          {settings.selectedMarket !== 'all' && (
            <span className="text-muted" style={{ fontSize: 14, marginLeft: 8 }}>
              ({settings.selectedMarket})
            </span>
          )}
        </h1>
        <div className="page-actions">
          <Button variant="secondary" icon={Printer} onClick={() => window.print()}>
            Export PDF
          </Button>
          <Button variant="secondary" icon={Target} onClick={() => setShowBudgetModal(true)}>
            Set Budget
          </Button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="filters-bar" style={{ marginBottom: 16 }}>
        <div className="filter-group">
          <label>Period:</label>
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
        </div>
        <div className="filter-group">
          <label>View By:</label>
          <select value={viewBy} onChange={(e) => setViewBy(e.target.value)}>
            <option value="rep">Sales Rep</option>
            <option value="market">Market</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <Card style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'var(--primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <DollarSign size={24} color="var(--primary)" />
            </div>
            <div>
              <div className="stat-label">Won This {period === 'month' ? 'Month' : period === 'quarter' ? 'Quarter' : 'Year'}</div>
              <div className="stat-value" style={{ fontSize: 28, color: 'var(--success)' }}>
                {formatCurrency(totalWon)}
              </div>
              <div className="stat-meta">{wonDeals.length} deals closed</div>
            </div>
          </div>
        </Card>

        <Card style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'var(--warning-light, #fef3c7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <TrendingUp size={24} color="var(--warning)" />
            </div>
            <div>
              <div className="stat-label">Open Pipeline</div>
              <div className="stat-value" style={{ fontSize: 28, color: 'var(--primary)' }}>
                {formatCurrency(metrics.openPipelineValue)}
              </div>
              <div className="stat-meta">{metrics.openDealsCount} deals</div>
            </div>
          </div>
        </Card>

        <Card style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: '#dbeafe',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Target size={24} color="#3b82f6" />
            </div>
            <div>
              <div className="stat-label">Budget Pacing</div>
              <div className="stat-value" style={{
                fontSize: 28,
                color: pacingPercent >= 100 ? 'var(--success)' : pacingPercent >= 75 ? 'var(--warning)' : 'var(--danger)',
              }}>
                {pacingPercent}%
              </div>
              <div className="stat-meta">
                {formatCurrency(budgetPacing.actualRevenue)} of {formatCurrency(budgetPacing.budgetAmount)}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Budget Pacing Bar */}
      {budgetPacing.budgetAmount > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <h3>Budget vs Actual - {getPeriodLabel()}</h3>
          </CardHeader>
          <CardBody>
            <div style={{ marginBottom: 12 }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 8,
                fontSize: 14,
              }}>
                <span>Actual: {formatCurrency(budgetPacing.actualRevenue)}</span>
                <span>Budget: {formatCurrency(budgetPacing.budgetAmount)}</span>
              </div>
              <div style={{
                width: '100%',
                height: 24,
                background: 'var(--gray-200)',
                borderRadius: 12,
                overflow: 'hidden',
                position: 'relative',
              }}>
                <div style={{
                  width: `${Math.min(pacingPercent, 100)}%`,
                  height: '100%',
                  background: pacingPercent >= 100 ? 'var(--success)' : pacingPercent >= 75 ? 'var(--warning)' : 'var(--primary)',
                  borderRadius: 12,
                  transition: 'width 0.3s ease',
                }} />
                {/* Expected pacing marker */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: `${Math.min(budgetPacing.expectedPacing * 100, 100)}%`,
                  width: 2,
                  height: '100%',
                  background: 'var(--gray-600)',
                }} />
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 8,
                fontSize: 12,
                color: 'var(--text-secondary)',
              }}>
                <span>0%</span>
                <span style={{ marginLeft: `${Math.min(budgetPacing.expectedPacing * 100, 100) - 10}%` }}>
                  Expected: {Math.round(budgetPacing.expectedPacing * 100)}%
                </span>
                <span>100%</span>
              </div>
            </div>
            <div style={{
              padding: 12,
              background: budgetPacing.variance >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              borderRadius: 8,
              textAlign: 'center',
            }}>
              <span style={{
                fontWeight: 600,
                color: budgetPacing.variance >= 0 ? 'var(--success)' : 'var(--danger)',
              }}>
                {budgetPacing.variance >= 0 ? '+' : ''}{formatCurrency(budgetPacing.variance)} variance
              </span>
              <span style={{ color: 'var(--text-secondary)', marginLeft: 8 }}>
                ({budgetPacing.variance >= 0 ? 'ahead of' : 'behind'} expected pacing)
              </span>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Performance Table */}
      <Card>
        <CardHeader>
          <h3>Performance by {viewBy === 'rep' ? 'Sales Rep' : 'Market'}</h3>
        </CardHeader>
        <CardBody>
          {displayData.length === 0 ? (
            <p className="text-muted">No data available for the selected period.</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>{viewBy === 'rep' ? 'Sales Rep' : 'Market'}</th>
                    <th style={{ textAlign: 'right' }}>Won ({getPeriodLabel()})</th>
                    <th style={{ textAlign: 'right' }}>Pending</th>
                    <th style={{ textAlign: 'right' }}>Open Pipeline</th>
                    <th style={{ textAlign: 'right' }}>Total Potential</th>
                    <th style={{ textAlign: 'center' }}>Deals</th>
                  </tr>
                </thead>
                <tbody>
                  {displayData.map(row => (
                    <tr key={row.name}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {viewBy === 'rep' ? <Users size={16} /> : <MapPin size={16} />}
                          <span style={{ fontWeight: 500 }}>{row.name}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--success)' }}>
                        {formatCurrency(row.won)}
                      </td>
                      <td style={{ textAlign: 'right', color: 'var(--warning)' }}>
                        {formatCurrency(row.pending)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {formatCurrency(row.openPipeline)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--primary)' }}>
                        {formatCurrency(row.won + row.pending + row.openPipeline)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {row.deals.length}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ fontWeight: 600, borderTop: '2px solid var(--border-color)' }}>
                    <td>Total</td>
                    <td style={{ textAlign: 'right', color: 'var(--success)' }}>
                      {formatCurrency(displayData.reduce((sum, r) => sum + r.won, 0))}
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--warning)' }}>
                      {formatCurrency(displayData.reduce((sum, r) => sum + r.pending, 0))}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {formatCurrency(displayData.reduce((sum, r) => sum + r.openPipeline, 0))}
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--primary)' }}>
                      {formatCurrency(displayData.reduce((sum, r) => sum + r.won + r.pending + r.openPipeline, 0))}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {displayData.reduce((sum, r) => sum + r.deals.length, 0)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* YoY Comparison */}
      <Card className="mt-6">
        <CardHeader>
          <h3>Year-over-Year Comparison</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 500 }}>YTD {ytdComparison.currentYear}:</span>
              <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{formatCurrency(ytdComparison.currentYTD)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {ytdComparison.change >= 0 ? (
                <ArrowUp size={16} color="var(--success)" />
              ) : (
                <ArrowDown size={16} color="var(--danger)" />
              )}
              <span style={{
                fontWeight: 600,
                color: ytdComparison.change >= 0 ? 'var(--success)' : 'var(--danger)',
              }}>
                {ytdComparison.change >= 0 ? '+' : ''}{ytdComparison.change}% vs {ytdComparison.lastYear}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yoyData.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" />
                <XAxis dataKey="month" stroke="var(--gray-500)" fontSize={12} />
                <YAxis
                  stroke="var(--gray-500)"
                  fontSize={12}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    background: 'white',
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    boxShadow: 'var(--shadow-md)',
                  }}
                />
                <Legend />
                <Bar dataKey={`${yoyData.lastYear}`} fill="var(--gray-300)" name={`${yoyData.lastYear}`} radius={[4, 4, 0, 0]} />
                <Bar dataKey={`${yoyData.currentYear}`} fill="var(--primary)" name={`${yoyData.currentYear}`} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      {/* Set Budget Modal */}
      <Modal
        isOpen={showBudgetModal}
        onClose={() => setShowBudgetModal(false)}
        title="Set Budget Target"
        size="medium"
      >
        <form onSubmit={handleAddBudget}>
          <FormField label="Market">
            <Select
              value={budgetData.market}
              onChange={(e) => setBudgetData({ ...budgetData, market: e.target.value })}
            >
              <option value="">All Markets</option>
              {MARKETS.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Period" required>
            <Input
              type="month"
              value={budgetData.period}
              onChange={(e) => setBudgetData({ ...budgetData, period: e.target.value })}
              required
            />
          </FormField>

          <FormField label="Budget Amount" required>
            <Input
              type="number"
              value={budgetData.amount}
              onChange={(e) => setBudgetData({ ...budgetData, amount: e.target.value })}
              placeholder="50000"
              min="0"
              required
            />
          </FormField>

          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowBudgetModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Budget</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
