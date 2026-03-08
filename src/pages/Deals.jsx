import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, DollarSign, List, LayoutGrid, Calendar } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { DEAL_STAGES, PRODUCTS, MARKETS } from '../services/storage';
import { formatCurrency, formatDate, searchFilter, cleanName } from '../utils/helpers';

export default function Deals() {
  const navigate = useNavigate();
  const { deals, companies, accounts, addDeal, filterByMarket, settings } = useData();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState('kanban');
  const [filterStage, setFilterStage] = useState('all');
  const [formData, setFormData] = useState({
    companyId: '',
    accountId: '',
    value: '',
    stage: '1 Initial Contact',
    closeDate: '',
    flightStartDate: '',
    flightEndDate: '',
    product: '',
    market: '',
    owner: '',
    notes: '',
  });

  const filteredDeals = useMemo(() => {
    let result = filterByMarket(deals);
    result = searchFilter(result, search, ['product', 'owner', 'market']);

    if (filterStage !== 'all') {
      result = result.filter(d => d.stage === filterStage);
    }

    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [deals, search, filterStage, filterByMarket]);

  const handleSubmit = (e) => {
    e.preventDefault();
    addDeal({
      ...formData,
      value: parseFloat(formData.value) || 0,
    });
    setShowModal(false);
    setFormData({
      companyId: '',
      accountId: '',
      value: '',
      stage: '1 Initial Contact',
      closeDate: '',
      flightStartDate: '',
      flightEndDate: '',
      product: '',
      market: '',
      owner: '',
      notes: '',
    });
  };

  const getCompanyName = (companyId) => {
    const company = companies.find(c => c.id === companyId);
    return company ? cleanName(company.name) : 'Unknown Company';
  };

  const getAccountName = (accountId) => {
    const account = accounts.find(a => a.id === accountId);
    return account ? account.name : null;
  };

  const getDisplayName = (deal) => {
    if (deal.accountId) {
      return getAccountName(deal.accountId) || getCompanyName(deal.companyId);
    }
    return getCompanyName(deal.companyId);
  };

  const dealsByStage = DEAL_STAGES.reduce((acc, stage) => {
    acc[stage] = filteredDeals.filter(d => d.stage === stage);
    return acc;
  }, {});

  // Calculate pipeline totals
  const pipelineTotals = useMemo(() => {
    const openStages = ['1 Initial Contact', '2 Consideration', '3 Proposal Presented'];
    const pendingStages = ['4 Contract Expected'];

    const openDeals = filteredDeals.filter(d => openStages.includes(d.stage));
    const pendingDeals = filteredDeals.filter(d => pendingStages.includes(d.stage));

    return {
      open: openDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0),
      pending: pendingDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0),
      openCount: openDeals.length,
      pendingCount: pendingDeals.length,
    };
  }, [filteredDeals]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Deals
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
            placeholder="Search deals..."
          />
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'kanban' ? 'secondary' : 'ghost'}
              icon={LayoutGrid}
              onClick={() => setViewMode('kanban')}
              size="small"
            />
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              icon={List}
              onClick={() => setViewMode('list')}
              size="small"
            />
          </div>
          <Button icon={Plus} onClick={() => setShowModal(true)}>
            Add Deal
          </Button>
        </div>
      </div>

      {/* Pipeline Summary */}
      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <div className="stat-card" style={{ padding: 12 }}>
          <div className="stat-label">Open Pipeline</div>
          <div className="stat-value" style={{ fontSize: 20, color: 'var(--primary)' }}>
            {formatCurrency(pipelineTotals.open)}
          </div>
          <div className="stat-meta">{pipelineTotals.openCount} deals</div>
        </div>
        <div className="stat-card" style={{ padding: 12 }}>
          <div className="stat-label">Pending Orders</div>
          <div className="stat-value" style={{ fontSize: 20, color: 'var(--warning)' }}>
            {formatCurrency(pipelineTotals.pending)}
          </div>
          <div className="stat-meta">{pipelineTotals.pendingCount} deals</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Stage:</label>
          <select value={filterStage} onChange={(e) => setFilterStage(e.target.value)}>
            <option value="all">All Stages</option>
            {DEAL_STAGES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {deals.length === 0 ? (
        <Card>
          <EmptyState
            icon={DollarSign}
            title="No deals yet"
            description="Add your first deal to start tracking your pipeline."
            action={
              <Button icon={Plus} onClick={() => setShowModal(true)}>
                Add Deal
              </Button>
            }
          />
        </Card>
      ) : viewMode === 'kanban' ? (
        <div className="kanban-board">
          {DEAL_STAGES.map(stage => {
            const stageDeals = dealsByStage[stage] || [];
            const stageValue = stageDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);
            return (
              <div key={stage} className="kanban-column">
                <div className="kanban-header">
                  <div>
                    <div className="kanban-title">{stage}</div>
                    <div className="kanban-value">{formatCurrency(stageValue)}</div>
                  </div>
                  <span className="kanban-count">{stageDeals.length}</span>
                </div>
                <div className="kanban-cards">
                  {stageDeals.map(deal => (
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
                      {(deal.flightStartDate || deal.flightEndDate) && (
                        <div className="kanban-card-flight">
                          <Calendar size={12} />
                          <span>
                            {deal.flightStartDate ? formatDate(deal.flightStartDate) : '—'}
                            {' → '}
                            {deal.flightEndDate ? formatDate(deal.flightEndDate) : '—'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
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
                {filteredDeals.map(deal => (
                  <tr
                    key={deal.id}
                    className="table-row-clickable"
                    onClick={() => navigate(`/deals/${deal.id}`)}
                  >
                    <td>{getDisplayName(deal)}</td>
                    <td>{deal.product || '—'}</td>
                    <td>{formatCurrency(deal.value)}</td>
                    <td><Badge type="stage">{deal.stage}</Badge></td>
                    <td>
                      {deal.flightStartDate || deal.flightEndDate ? (
                        <span style={{ fontSize: 12 }}>
                          {deal.flightStartDate ? formatDate(deal.flightStartDate) : '—'}
                          {' → '}
                          {deal.flightEndDate ? formatDate(deal.flightEndDate) : '—'}
                        </span>
                      ) : '—'}
                    </td>
                    <td>{deal.market || '—'}</td>
                    <td>{deal.owner || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add Deal"
        size="large"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <FormField label="Account">
              <Select
                value={formData.accountId}
                onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
              >
                <option value="">Select an account</option>
                {accounts.map(account => (
                  <option key={account.id} value={account.id}>
                    {account.name} {account.company ? `(${account.company})` : ''}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Company">
              <Select
                value={formData.companyId}
                onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
              >
                <option value="">Select a company</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>
                    {cleanName(company.name)}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Deal Value" required>
              <Input
                type="number"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                placeholder="10000"
                min="0"
                required
              />
            </FormField>

            <FormField label="Product">
              <Select
                value={formData.product}
                onChange={(e) => setFormData({ ...formData, product: e.target.value })}
              >
                <option value="">Select a product</option>
                {PRODUCTS.map(product => (
                  <option key={product} value={product}>{product}</option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Market">
              <Select
                value={formData.market}
                onChange={(e) => setFormData({ ...formData, market: e.target.value })}
              >
                <option value="">Select market</option>
                {MARKETS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Stage">
              <Select
                value={formData.stage}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
              >
                {DEAL_STAGES.map(stage => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Flight Start Date">
              <Input
                type="date"
                value={formData.flightStartDate}
                onChange={(e) => setFormData({ ...formData, flightStartDate: e.target.value })}
              />
            </FormField>

            <FormField label="Flight End Date">
              <Input
                type="date"
                value={formData.flightEndDate}
                onChange={(e) => setFormData({ ...formData, flightEndDate: e.target.value })}
              />
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Expected Close Date">
              <Input
                type="date"
                value={formData.closeDate}
                onChange={(e) => setFormData({ ...formData, closeDate: e.target.value })}
              />
            </FormField>

            <FormField label="Owner">
              <Input
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                placeholder="Sales rep name"
              />
            </FormField>
          </div>

          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any additional notes..."
            />
          </FormField>

          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Deal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
