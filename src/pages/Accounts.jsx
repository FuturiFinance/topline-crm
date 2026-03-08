import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Mail, Phone, Building2, Star, MapPin, Filter } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { PRIORITY_LEVELS, REVENUE_POTENTIAL, INDUSTRIES, MARKETS } from '../services/storage';
import { searchFilter } from '../utils/helpers';

const priorityColors = {
  A: 'red',
  B: 'yellow',
  C: 'blue',
  D: 'gray',
};

export default function Accounts() {
  const navigate = useNavigate();
  const { accounts, companies, addAccount, filterByMarket, settings } = useData();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [sortBy, setSortBy] = useState('priority');
  const [filterPriority, setFilterPriority] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    company: '',
    companyId: '',
    email: '',
    phone: '',
    market: '',
    industry: '',
    priority: 'C',
    revenuePotential: 3,
    notes: '',
  });

  const filteredAccounts = useMemo(() => {
    let result = filterByMarket(accounts);
    result = searchFilter(result, search, ['name', 'title', 'email', 'company', 'market']);

    if (filterPriority !== 'all') {
      result = result.filter(a => a.priority === filterPriority);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'priority') {
        return (a.priority || 'D').localeCompare(b.priority || 'D');
      } else if (sortBy === 'revenue') {
        return (b.revenuePotential || 0) - (a.revenuePotential || 0);
      } else if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

    return result;
  }, [accounts, search, filterPriority, sortBy, filterByMarket]);

  const handleSubmit = (e) => {
    e.preventDefault();
    addAccount(formData);
    setShowModal(false);
    setFormData({
      name: '',
      title: '',
      company: '',
      companyId: '',
      email: '',
      phone: '',
      market: '',
      industry: '',
      priority: 'C',
      revenuePotential: 3,
      notes: '',
    });
  };

  const getRevenueLabel = (value) => {
    const rev = REVENUE_POTENTIAL.find(r => r.value === value);
    return rev ? '$'.repeat(value) : '$$$';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Accounts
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
            placeholder="Search accounts..."
          />
          <Button icon={Plus} onClick={() => setShowModal(true)}>
            Add Account
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Priority:</label>
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
            <option value="all">All</option>
            {PRIORITY_LEVELS.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="priority">Priority</option>
            <option value="revenue">Revenue Potential</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {accounts.length === 0 ? (
        <Card>
          <EmptyState
            icon={Users}
            title="No accounts yet"
            description="Add your first account to start tracking your client relationships."
            action={
              <Button icon={Plus} onClick={() => setShowModal(true)}>
                Add Account
              </Button>
            }
          />
        </Card>
      ) : filteredAccounts.length === 0 ? (
        <Card>
          <EmptyState
            icon={Users}
            title="No accounts found"
            description="Try adjusting your search or filters."
          />
        </Card>
      ) : (
        <div className="list-grid">
          {filteredAccounts.map(account => (
            <Card
              key={account.id}
              className="list-item-card"
              onClick={() => navigate(`/accounts/${account.id}`)}
            >
              <div className="list-item-header">
                <div>
                  <div className="list-item-title">
                    <Badge variant={priorityColors[account.priority] || 'gray'}>
                      {account.priority || 'C'}
                    </Badge>
                    <span style={{ marginLeft: 8 }}>{account.name}</span>
                  </div>
                  {account.title && (
                    <div className="list-item-subtitle">{account.title}</div>
                  )}
                </div>
                <div className="revenue-indicator" title="Revenue Potential">
                  <span className="revenue-stars">
                    {getRevenueLabel(account.revenuePotential)}
                  </span>
                </div>
              </div>
              <div className="list-item-meta">
                {account.company && (
                  <span>
                    <Building2 size={14} />
                    {account.company}
                  </span>
                )}
                {account.market && (
                  <span>
                    <MapPin size={14} />
                    {account.market}
                  </span>
                )}
                {account.email && (
                  <span>
                    <Mail size={14} />
                    {account.email}
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add Account"
        size="large"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <FormField label="Name" required>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </FormField>

            <FormField label="Title">
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Sales Manager"
              />
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Company">
              <Input
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
            </FormField>

            <FormField label="Industry">
              <Select
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              >
                <option value="">Select industry</option>
                {INDUSTRIES.map(ind => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Email">
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </FormField>

            <FormField label="Phone">
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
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

            <FormField label="Priority">
              <Select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                {PRIORITY_LEVELS.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField label="Revenue Potential">
            <Select
              value={formData.revenuePotential}
              onChange={(e) => setFormData({ ...formData, revenuePotential: parseInt(e.target.value) })}
            >
              {REVENUE_POTENTIAL.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </Select>
          </FormField>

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
            <Button type="submit">Add Account</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
