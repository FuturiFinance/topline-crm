import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, UserPlus, Mail, Phone, MapPin, Tag } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { LEAD_STAGES, LEAD_SOURCES, INDUSTRIES, MARKETS } from '../services/storage';
import { searchFilter } from '../utils/helpers';

const stageColors = {
  'New': 'blue',
  'Contacted': 'cyan',
  'Qualified': 'yellow',
  'Converted': 'green',
  'Disqualified': 'gray',
};

export default function Leads() {
  const navigate = useNavigate();
  const { leads, addLead, filterByMarket, settings } = useData();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [filterStage, setFilterStage] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    title: '',
    email: '',
    phone: '',
    market: '',
    industry: '',
    source: '',
    stage: 'New',
    notes: '',
  });

  const filteredLeads = useMemo(() => {
    let result = filterByMarket(leads);
    result = searchFilter(result, search, ['name', 'company', 'email', 'market', 'source']);

    if (filterStage !== 'all') {
      result = result.filter(l => l.stage === filterStage);
    }
    if (filterSource !== 'all') {
      result = result.filter(l => l.source === filterSource);
    }

    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [leads, search, filterStage, filterSource, filterByMarket]);

  // Active leads (not converted or disqualified)
  const activeLeads = filteredLeads.filter(l => !['Converted', 'Disqualified'].includes(l.stage));

  const handleSubmit = (e) => {
    e.preventDefault();
    addLead(formData);
    setShowModal(false);
    setFormData({
      name: '',
      company: '',
      title: '',
      email: '',
      phone: '',
      market: '',
      industry: '',
      source: '',
      stage: 'New',
      notes: '',
    });
  };

  // Calculate stats
  const stats = useMemo(() => {
    const total = leads.length;
    const byStage = {};
    LEAD_STAGES.forEach(s => { byStage[s] = 0; });
    leads.forEach(l => {
      byStage[l.stage] = (byStage[l.stage] || 0) + 1;
    });
    return { total, byStage };
  }, [leads]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Leads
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
            placeholder="Search leads..."
          />
          <Button icon={Plus} onClick={() => setShowModal(true)}>
            Add Lead
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 16 }}>
        {LEAD_STAGES.filter(s => !['Converted', 'Disqualified'].includes(s)).map(stage => (
          <div key={stage} className="stat-card" style={{ padding: 12 }}>
            <div className="stat-label">{stage}</div>
            <div className="stat-value" style={{ fontSize: 24 }}>{stats.byStage[stage] || 0}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Stage:</label>
          <select value={filterStage} onChange={(e) => setFilterStage(e.target.value)}>
            <option value="all">All Stages</option>
            {LEAD_STAGES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Source:</label>
          <select value={filterSource} onChange={(e) => setFilterSource(e.target.value)}>
            <option value="all">All Sources</option>
            {LEAD_SOURCES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {leads.length === 0 ? (
        <Card>
          <EmptyState
            icon={UserPlus}
            title="No leads yet"
            description="Add your first lead to start building your pipeline."
            action={
              <Button icon={Plus} onClick={() => setShowModal(true)}>
                Add Lead
              </Button>
            }
          />
        </Card>
      ) : filteredLeads.length === 0 ? (
        <Card>
          <EmptyState
            icon={UserPlus}
            title="No leads found"
            description="Try adjusting your search or filters."
          />
        </Card>
      ) : (
        <div className="list-grid">
          {filteredLeads.map(lead => (
            <Card
              key={lead.id}
              className="list-item-card"
              onClick={() => navigate(`/leads/${lead.id}`)}
            >
              <div className="list-item-header">
                <div>
                  <div className="list-item-title">{lead.name}</div>
                  {lead.company && (
                    <div className="list-item-subtitle">{lead.company}</div>
                  )}
                </div>
                <Badge variant={stageColors[lead.stage] || 'gray'}>{lead.stage}</Badge>
              </div>
              <div className="list-item-meta">
                {lead.source && (
                  <span>
                    <Tag size={14} />
                    {lead.source}
                  </span>
                )}
                {lead.market && (
                  <span>
                    <MapPin size={14} />
                    {lead.market}
                  </span>
                )}
                {lead.email && (
                  <span>
                    <Mail size={14} />
                    {lead.email}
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
        title="Add Lead"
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
            <FormField label="Company">
              <Input
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Title">
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
            <FormField label="Lead Source" required>
              <Select
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                required
              >
                <option value="">Select source</option>
                {LEAD_SOURCES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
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
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit">Add Lead</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
