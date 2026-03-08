import { useState } from 'react';
import { Settings as SettingsIcon, Users, Target, Plus, Trash2, Edit2, Save, X, DollarSign, Database, Download, RefreshCw } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { TEAM_ROLES, QUOTA_PERIODS } from '../services/storage';
import { formatCurrency } from '../utils/helpers';
import { loadSeedData, clearSeedData } from '../data/seedData';

export default function Settings() {
  const {
    teamMembers,
    quotas,
    deals,
    companies,
    accounts,
    leads,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    addQuota,
    updateQuota,
    deleteQuota,
  } = useData();

  const [activeTab, setActiveTab] = useState('team');
  const [editingMember, setEditingMember] = useState(null);
  const [editingQuota, setEditingQuota] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddQuota, setShowAddQuota] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataMessage, setDataMessage] = useState(null);

  // Team member form
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    role: 'rep',
  });

  // Quota form
  const [quotaForm, setQuotaForm] = useState({
    repId: '',
    period: '',
    amount: '',
    periodType: 'monthly',
  });

  const handleAddMember = () => {
    if (!memberForm.name.trim()) return;
    addTeamMember(memberForm);
    setMemberForm({ name: '', email: '', role: 'rep' });
    setShowAddMember(false);
  };

  const handleUpdateMember = () => {
    if (!memberForm.name.trim() || !editingMember) return;
    updateTeamMember(editingMember, memberForm);
    setMemberForm({ name: '', email: '', role: 'rep' });
    setEditingMember(null);
  };

  const handleDeleteMember = (id) => {
    if (confirm('Are you sure you want to delete this team member?')) {
      deleteTeamMember(id);
    }
  };

  const startEditMember = (member) => {
    setEditingMember(member.id);
    setMemberForm({
      name: member.name,
      email: member.email || '',
      role: member.role || 'rep',
    });
  };

  const cancelEditMember = () => {
    setEditingMember(null);
    setMemberForm({ name: '', email: '', role: 'rep' });
  };

  // Get period key based on type and date
  const getPeriodKey = (periodType) => {
    const now = new Date();
    if (periodType === 'monthly') {
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    } else if (periodType === 'quarterly') {
      const quarter = Math.floor(now.getMonth() / 3) + 1;
      return `${now.getFullYear()}-Q${quarter}`;
    } else {
      return `${now.getFullYear()}`;
    }
  };

  const handleAddQuota = () => {
    if (!quotaForm.repId || !quotaForm.amount) return;
    const period = quotaForm.period || getPeriodKey(quotaForm.periodType);
    addQuota({
      repId: quotaForm.repId,
      period,
      periodType: quotaForm.periodType,
      amount: parseFloat(quotaForm.amount) || 0,
    });
    setQuotaForm({ repId: '', period: '', amount: '', periodType: 'monthly' });
    setShowAddQuota(false);
  };

  const handleUpdateQuota = () => {
    if (!quotaForm.amount || !editingQuota) return;
    updateQuota(editingQuota, {
      amount: parseFloat(quotaForm.amount) || 0,
    });
    setQuotaForm({ repId: '', period: '', amount: '', periodType: 'monthly' });
    setEditingQuota(null);
  };

  const handleDeleteQuota = (id) => {
    if (confirm('Are you sure you want to delete this quota?')) {
      deleteQuota(id);
    }
  };

  const startEditQuota = (quota) => {
    setEditingQuota(quota.id);
    setQuotaForm({
      repId: quota.repId,
      period: quota.period,
      amount: quota.amount?.toString() || '',
      periodType: quota.periodType || 'monthly',
    });
  };

  const cancelEditQuota = () => {
    setEditingQuota(null);
    setQuotaForm({ repId: '', period: '', amount: '', periodType: 'monthly' });
  };

  const getRepName = (repId) => {
    const member = teamMembers.find(m => m.id === repId);
    return member?.name || 'Unknown';
  };

  const getRoleLabel = (role) => {
    const found = TEAM_ROLES.find(r => r.value === role);
    return found?.label || role;
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
      </div>

      {/* Tabs */}
      <div className="tabs mb-4">
        <button
          className={`tab ${activeTab === 'team' ? 'active' : ''}`}
          onClick={() => setActiveTab('team')}
        >
          <Users size={18} />
          Team Members
        </button>
        <button
          className={`tab ${activeTab === 'quotas' ? 'active' : ''}`}
          onClick={() => setActiveTab('quotas')}
        >
          <Target size={18} />
          Quotas & Goals
        </button>
        <button
          className={`tab ${activeTab === 'data' ? 'active' : ''}`}
          onClick={() => setActiveTab('data')}
        >
          <Database size={18} />
          Data Management
        </button>
      </div>

      {/* Team Members Tab */}
      {activeTab === 'team' && (
        <Card>
          <CardHeader>
            <h3>Team Members</h3>
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => setShowAddMember(true)}
            >
              Add Team Member
            </Button>
          </CardHeader>
          <CardBody>
            {/* Add Member Form */}
            {showAddMember && (
              <div className="form-card mb-4">
                <h4 style={{ marginBottom: 16 }}>Add Team Member</h4>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Name *</label>
                    <input
                      type="text"
                      value={memberForm.name}
                      onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                      placeholder="John Smith"
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={memberForm.email}
                      onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                      placeholder="john@company.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>Role</label>
                    <select
                      value={memberForm.role}
                      onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                    >
                      {TEAM_ROLES.map(role => (
                        <option key={role.value} value={role.value}>{role.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-actions">
                  <Button variant="secondary" onClick={() => setShowAddMember(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" onClick={handleAddMember}>
                    Add Member
                  </Button>
                </div>
              </div>
            )}

            {teamMembers.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No team members yet"
                description="Add team members to assign them to accounts, leads, and deals."
              />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th style={{ width: 120 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamMembers.map(member => (
                      <tr key={member.id}>
                        {editingMember === member.id ? (
                          <>
                            <td>
                              <input
                                type="text"
                                value={memberForm.name}
                                onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                                style={{ width: '100%' }}
                              />
                            </td>
                            <td>
                              <input
                                type="email"
                                value={memberForm.email}
                                onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                                style={{ width: '100%' }}
                              />
                            </td>
                            <td>
                              <select
                                value={memberForm.role}
                                onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                                style={{ width: '100%' }}
                              >
                                {TEAM_ROLES.map(role => (
                                  <option key={role.value} value={role.value}>{role.label}</option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                  className="icon-btn success"
                                  onClick={handleUpdateMember}
                                  title="Save"
                                >
                                  <Save size={16} />
                                </button>
                                <button
                                  className="icon-btn"
                                  onClick={cancelEditMember}
                                  title="Cancel"
                                >
                                  <X size={16} />
                                </button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div className="avatar small">
                                  {member.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                                <span style={{ fontWeight: 500 }}>{member.name}</span>
                              </div>
                            </td>
                            <td>{member.email || '—'}</td>
                            <td>
                              <span className={`role-badge ${member.role}`}>
                                {getRoleLabel(member.role)}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                  className="icon-btn"
                                  onClick={() => startEditMember(member)}
                                  title="Edit"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button
                                  className="icon-btn danger"
                                  onClick={() => handleDeleteMember(member.id)}
                                  title="Delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {/* Data Management Tab */}
      {activeTab === 'data' && (
        <Card>
          <CardHeader>
            <h3>Data Management</h3>
          </CardHeader>
          <CardBody>
            <div className="form-card mb-4">
              <h4 style={{ marginBottom: 8 }}>Load Sample Data</h4>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                Load deals and companies from the seed data file (crm-seed-data.json in public folder).
                This will replace any existing deals and companies.
              </p>

              {dataMessage && (
                <div
                  className={`alert ${dataMessage.type}`}
                  style={{ marginBottom: 16, padding: '12px 16px', borderRadius: 8 }}
                >
                  {dataMessage.text}
                </div>
              )}

              <div style={{ display: 'flex', gap: 12 }}>
                <Button
                  variant="primary"
                  icon={dataLoading ? RefreshCw : Download}
                  disabled={dataLoading}
                  onClick={async () => {
                    setDataLoading(true);
                    setDataMessage(null);
                    try {
                      const result = await loadSeedData();
                      if (result.success) {
                        setDataMessage({
                          type: 'success',
                          text: `Loaded ${result.deals} deals and ${result.companies} companies. Refreshing...`,
                        });
                        setTimeout(() => window.location.reload(), 1500);
                      } else {
                        setDataMessage({
                          type: 'error',
                          text: result.error || 'Failed to load seed data. Make sure crm-seed-data.json exists in the public folder.',
                        });
                      }
                    } catch (err) {
                      setDataMessage({
                        type: 'error',
                        text: `Error: ${err.message}`,
                      });
                    }
                    setDataLoading(false);
                  }}
                >
                  {dataLoading ? 'Loading...' : 'Load Sample Data'}
                </Button>
              </div>
            </div>

            <div className="form-card">
              <h4 style={{ marginBottom: 8 }}>Clear All Data</h4>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                Remove all data from localStorage. This action cannot be undone.
              </p>
              <Button
                variant="danger"
                icon={Trash2}
                onClick={() => {
                  if (confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
                    clearSeedData();
                    setDataMessage({
                      type: 'success',
                      text: 'All data cleared. Refreshing...',
                    });
                    setTimeout(() => window.location.reload(), 1000);
                  }
                }}
              >
                Clear All Data
              </Button>
            </div>

            <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-secondary)', borderRadius: 8 }}>
              <h4 style={{ marginBottom: 8 }}>Current Data Stats</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--primary)' }}>{deals.length}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>Deals</div>
                </div>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--primary)' }}>{companies.length}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>Companies</div>
                </div>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--primary)' }}>{accounts.length}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>Accounts</div>
                </div>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--primary)' }}>{leads.length}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>Leads</div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Quotas Tab */}
      {activeTab === 'quotas' && (
        <Card>
          <CardHeader>
            <h3>Revenue Quotas</h3>
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => setShowAddQuota(true)}
              disabled={teamMembers.length === 0}
            >
              Add Quota
            </Button>
          </CardHeader>
          <CardBody>
            {teamMembers.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Add team members first"
                description="You need to add team members before setting quotas."
              />
            ) : (
              <>
                {/* Add Quota Form */}
                {showAddQuota && (
                  <div className="form-card mb-4">
                    <h4 style={{ marginBottom: 16 }}>Add Quota</h4>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Team Member *</label>
                        <select
                          value={quotaForm.repId}
                          onChange={(e) => setQuotaForm({ ...quotaForm, repId: e.target.value })}
                        >
                          <option value="">Select team member</option>
                          {teamMembers.map(member => (
                            <option key={member.id} value={member.id}>{member.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Period Type</label>
                        <select
                          value={quotaForm.periodType}
                          onChange={(e) => setQuotaForm({ ...quotaForm, periodType: e.target.value })}
                        >
                          {QUOTA_PERIODS.map(period => (
                            <option key={period.value} value={period.value}>{period.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Period (optional)</label>
                        <input
                          type="text"
                          value={quotaForm.period}
                          onChange={(e) => setQuotaForm({ ...quotaForm, period: e.target.value })}
                          placeholder={getPeriodKey(quotaForm.periodType)}
                        />
                        <small className="text-muted">Leave blank for current period</small>
                      </div>
                      <div className="form-group">
                        <label>Target Amount *</label>
                        <input
                          type="number"
                          value={quotaForm.amount}
                          onChange={(e) => setQuotaForm({ ...quotaForm, amount: e.target.value })}
                          placeholder="50000"
                        />
                      </div>
                    </div>
                    <div className="form-actions">
                      <Button variant="secondary" onClick={() => setShowAddQuota(false)}>
                        Cancel
                      </Button>
                      <Button variant="primary" onClick={handleAddQuota}>
                        Add Quota
                      </Button>
                    </div>
                  </div>
                )}

                {quotas.length === 0 ? (
                  <EmptyState
                    icon={Target}
                    title="No quotas set"
                    description="Set revenue quotas for your team members to track progress."
                  />
                ) : (
                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Team Member</th>
                          <th>Period</th>
                          <th>Target Amount</th>
                          <th style={{ width: 120 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {quotas.map(quota => (
                          <tr key={quota.id}>
                            {editingQuota === quota.id ? (
                              <>
                                <td>{getRepName(quota.repId)}</td>
                                <td>{quota.period}</td>
                                <td>
                                  <input
                                    type="number"
                                    value={quotaForm.amount}
                                    onChange={(e) => setQuotaForm({ ...quotaForm, amount: e.target.value })}
                                    style={{ width: 150 }}
                                  />
                                </td>
                                <td>
                                  <div style={{ display: 'flex', gap: 8 }}>
                                    <button
                                      className="icon-btn success"
                                      onClick={handleUpdateQuota}
                                      title="Save"
                                    >
                                      <Save size={16} />
                                    </button>
                                    <button
                                      className="icon-btn"
                                      onClick={cancelEditQuota}
                                      title="Cancel"
                                    >
                                      <X size={16} />
                                    </button>
                                  </div>
                                </td>
                              </>
                            ) : (
                              <>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div className="avatar small">
                                      {getRepName(quota.repId)?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                    </div>
                                    <span style={{ fontWeight: 500 }}>{getRepName(quota.repId)}</span>
                                  </div>
                                </td>
                                <td>
                                  <span className="period-badge">
                                    {quota.period}
                                  </span>
                                </td>
                                <td style={{ fontWeight: 600, color: 'var(--primary)' }}>
                                  {formatCurrency(quota.amount)}
                                </td>
                                <td>
                                  <div style={{ display: 'flex', gap: 8 }}>
                                    <button
                                      className="icon-btn"
                                      onClick={() => startEditQuota(quota)}
                                      title="Edit"
                                    >
                                      <Edit2 size={16} />
                                    </button>
                                    <button
                                      className="icon-btn danger"
                                      onClick={() => handleDeleteQuota(quota.id)}
                                      title="Delete"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
