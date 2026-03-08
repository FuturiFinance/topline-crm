import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, Plus, Phone, Mail, MessageSquare, Calendar, Video, MapPin, Star, Users, UserPlus, History } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { ACTIVITY_TYPES, PRIORITY_LEVELS, REVENUE_POTENTIAL, INDUSTRIES, MARKETS, CONTACT_ROLES, ACCOUNT_STATUSES } from '../services/storage';
import { formatRelativeTime, formatCurrency, formatDate, cleanName } from '../utils/helpers';

const activityIcons = {
  'Call': Phone,
  'Email': Mail,
  'Meeting': Calendar,
  'Note': MessageSquare,
  'Demo': Video,
  'Follow-up': Calendar,
  'Proposal Sent': MessageSquare,
  'Contract Sent': MessageSquare,
};

const priorityColors = {
  A: 'red',
  B: 'yellow',
  C: 'blue',
  D: 'gray',
};

export default function AccountDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getAccount,
    updateAccount,
    deleteAccount,
    getAccountActivities,
    getAccountDeals,
    addActivity,
    teamMembers,
    getAccountContacts,
    addContact,
    updateContact,
    deleteContact,
    getEntityAuditLogs,
    addAuditLog,
  } = useData();

  const account = getAccount(id);
  const activities = getAccountActivities(id);
  const deals = getAccountDeals(id);
  const contacts = getAccountContacts(id);
  const auditLogs = getEntityAuditLogs('account', id);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [formData, setFormData] = useState(account || {});
  const [activityData, setActivityData] = useState({
    type: 'Call',
    notes: '',
  });
  const [contactData, setContactData] = useState({
    name: '',
    email: '',
    phone: '',
    title: '',
    role: 'decision_maker',
  });
  const [editingContact, setEditingContact] = useState(null);

  if (!account) {
    return (
      <div>
        <Link to="/accounts" className="back-link">
          <ArrowLeft size={16} /> Back to Accounts
        </Link>
        <Card>
          <CardBody>
            <p>Account not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  const handleUpdate = (e) => {
    e.preventDefault();
    // Log audit
    addAuditLog({
      entityType: 'account',
      entityId: id,
      action: 'updated',
      changes: formData,
      previousValues: account,
    });
    updateAccount(id, formData);
    setShowEditModal(false);
  };

  const handleAddContact = (e) => {
    e.preventDefault();
    addContact({
      ...contactData,
      accountId: id,
    });
    setContactData({ name: '', email: '', phone: '', title: '', role: 'decision_maker' });
    setShowContactModal(false);
  };

  const handleUpdateContact = (e) => {
    e.preventDefault();
    if (editingContact) {
      updateContact(editingContact, contactData);
      setEditingContact(null);
    }
    setContactData({ name: '', email: '', phone: '', title: '', role: 'decision_maker' });
    setShowContactModal(false);
  };

  const handleDeleteContact = (contactId) => {
    if (confirm('Are you sure you want to remove this contact?')) {
      deleteContact(contactId);
    }
  };

  const startEditContact = (contact) => {
    setEditingContact(contact.id);
    setContactData({
      name: contact.name || '',
      email: contact.email || '',
      phone: contact.phone || '',
      title: contact.title || '',
      role: contact.role || 'decision_maker',
    });
    setShowContactModal(true);
  };

  const getRoleLabel = (role) => {
    const found = CONTACT_ROLES.find(r => r.value === role);
    return found?.label || role;
  };

  const handleDelete = () => {
    deleteAccount(id);
    navigate('/accounts');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    addActivity({
      ...activityData,
      accountId: id,
      market: account.market,
    });
    setShowActivityModal(false);
    setActivityData({ type: 'Call', notes: '' });
  };

  const totalDealValue = deals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);
  const getRevenueLabel = (value) => '$'.repeat(value || 3);

  return (
    <div>
      <Link to="/accounts" className="back-link">
        <ArrowLeft size={16} /> Back to Accounts
      </Link>

      <div className="detail-header">
        <div className="detail-title-section">
          <h1 className="detail-title">
            <Badge variant={priorityColors[account.priority] || 'gray'} style={{ marginRight: 12 }}>
              {account.priority || 'C'}
            </Badge>
            {account.name}
          </h1>
          <p className="detail-subtitle">
            {account.title && <span>{account.title}</span>}
            {account.company && <span> at {account.company}</span>}
          </p>
        </div>
        <div className="detail-actions">
          <Button
            variant="secondary"
            icon={Edit2}
            onClick={() => {
              setFormData(account);
              setShowEditModal(true);
            }}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            icon={Trash2}
            onClick={() => setShowDeleteDialog(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      <div className="detail-grid">
        <div>
          <Card className="detail-section">
            <CardHeader>
              <h3>Account Information</h3>
            </CardHeader>
            <CardBody>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Email</span>
                  <span className="info-value">
                    {account.email ? (
                      <a href={`mailto:${account.email}`}>{account.email}</a>
                    ) : '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Phone</span>
                  <span className="info-value">
                    {account.phone ? (
                      <a href={`tel:${account.phone}`}>{account.phone}</a>
                    ) : '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Market</span>
                  <span className="info-value">{account.market || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Industry</span>
                  <span className="info-value">{account.industry || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Priority</span>
                  <span className="info-value">
                    <Badge variant={priorityColors[account.priority] || 'gray'}>
                      {PRIORITY_LEVELS.find(p => p.value === account.priority)?.label || 'C - Medium'}
                    </Badge>
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Revenue Potential</span>
                  <span className="info-value revenue-stars">
                    {getRevenueLabel(account.revenuePotential)}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Assigned Rep</span>
                  <span className="info-value">
                    {account.assignedRep ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar small">
                          {teamMembers.find(m => m.id === account.assignedRep)?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
                        </div>
                        {teamMembers.find(m => m.id === account.assignedRep)?.name || 'Unknown'}
                      </div>
                    ) : '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Status</span>
                  <span className="info-value">
                    {account.status ? (
                      <span className={`status-badge ${account.status}`}>
                        {ACCOUNT_STATUSES.find(s => s.value === account.status)?.label || account.status}
                      </span>
                    ) : '—'}
                  </span>
                </div>
              </div>
              {account.notes && (
                <div className="info-item mt-4">
                  <span className="info-label">Notes</span>
                  <span className="info-value">{account.notes}</span>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Deals */}
          <Card className="detail-section">
            <CardHeader>
              <h3>Deals ({deals.length})</h3>
              <Button size="small" icon={Plus} onClick={() => navigate('/deals')}>
                Add Deal
              </Button>
            </CardHeader>
            <CardBody>
              {deals.length === 0 ? (
                <p className="text-muted">No deals for this account yet.</p>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Value</th>
                        <th>Stage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deals.map(deal => (
                        <tr
                          key={deal.id}
                          className="table-row-clickable"
                          onClick={() => navigate(`/deals/${deal.id}`)}
                        >
                          <td>{deal.product || '—'}</td>
                          <td>{formatCurrency(deal.value)}</td>
                          <td><Badge type="stage">{deal.stage}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Buying Committee */}
          <Card className="detail-section">
            <CardHeader>
              <h3>Buying Committee ({contacts.length})</h3>
              <Button size="small" icon={UserPlus} onClick={() => {
                setEditingContact(null);
                setContactData({ name: '', email: '', phone: '', title: '', role: 'decision_maker' });
                setShowContactModal(true);
              }}>
                Add Contact
              </Button>
            </CardHeader>
            <CardBody>
              {contacts.length === 0 ? (
                <p className="text-muted">No buying committee contacts added yet.</p>
              ) : (
                <div className="contact-list">
                  {contacts.map(contact => (
                    <div key={contact.id} className="contact-item">
                      <div className="contact-avatar">
                        {contact.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="contact-info">
                        <div className="contact-name">{contact.name}</div>
                        <div className="contact-title">{contact.title || '—'}</div>
                        <span className={`contact-role ${contact.role}`}>{getRoleLabel(contact.role)}</span>
                      </div>
                      <div className="contact-details">
                        {contact.email && (
                          <a href={`mailto:${contact.email}`} className="contact-link">
                            <Mail size={14} /> {contact.email}
                          </a>
                        )}
                        {contact.phone && (
                          <a href={`tel:${contact.phone}`} className="contact-link">
                            <Phone size={14} /> {contact.phone}
                          </a>
                        )}
                      </div>
                      <div className="contact-actions">
                        <button className="icon-btn" onClick={() => startEditContact(contact)} title="Edit">
                          <Edit2 size={14} />
                        </button>
                        <button className="icon-btn danger" onClick={() => handleDeleteContact(contact.id)} title="Remove">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Activity */}
          <Card>
            <CardHeader>
              <h3>Activity</h3>
              <Button size="small" icon={Plus} onClick={() => setShowActivityModal(true)}>
                Log Activity
              </Button>
            </CardHeader>
            <CardBody>
              {activities.length === 0 ? (
                <p className="text-muted">No activities logged yet.</p>
              ) : (
                <div className="activity-timeline">
                  {activities.map(activity => {
                    const Icon = activityIcons[activity.type] || MessageSquare;
                    return (
                      <div key={activity.id} className="activity-item">
                        <div className={`activity-icon ${activity.type.toLowerCase().replace(' ', '-')}`}>
                          <Icon size={16} />
                        </div>
                        <div className="activity-content">
                          <div className="activity-header">
                            <span className="activity-type">{activity.type}</span>
                            <span className="activity-time">{formatRelativeTime(activity.createdAt)}</span>
                          </div>
                          <p className="activity-text">{activity.notes}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div>
          <Card className="mb-4">
            <CardHeader>
              <h3>Quick Actions</h3>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {account.email && (
                  <Button
                    variant="outline"
                    icon={Mail}
                    onClick={() => window.location.href = `mailto:${account.email}`}
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    Send Email
                  </Button>
                )}
                {account.phone && (
                  <Button
                    variant="outline"
                    icon={Phone}
                    onClick={() => window.location.href = `tel:${account.phone}`}
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    Call
                  </Button>
                )}
                <Button
                  variant="outline"
                  icon={Plus}
                  onClick={() => setShowActivityModal(true)}
                  style={{ width: '100%', justifyContent: 'flex-start' }}
                >
                  Log Activity
                </Button>
                <Button
                  variant="outline"
                  icon={History}
                  onClick={() => setShowHistoryModal(true)}
                  style={{ width: '100%', justifyContent: 'flex-start' }}
                >
                  View History
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3>Summary</h3>
            </CardHeader>
            <CardBody>
              <div className="info-item mb-4">
                <span className="info-label">Total Deal Value</span>
                <span className="info-value" style={{ fontSize: 24, fontWeight: 600, color: 'var(--primary)' }}>
                  {formatCurrency(totalDealValue)}
                </span>
              </div>
              <div className="info-item mb-4">
                <span className="info-label">Active Deals</span>
                <span className="info-value" style={{ fontSize: 24, fontWeight: 600 }}>
                  {deals.filter(d => !['Closed-Won', 'Closed-Lost'].includes(d.stage)).length}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Activities Logged</span>
                <span className="info-value" style={{ fontSize: 24, fontWeight: 600 }}>
                  {activities.length}
                </span>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Account"
        size="large"
      >
        <form onSubmit={handleUpdate}>
          <div className="form-row">
            <FormField label="Name" required>
              <Input
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Title">
              <Input
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Company">
              <Input
                value={formData.company || ''}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
            </FormField>
            <FormField label="Industry">
              <Select
                value={formData.industry || ''}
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
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </FormField>
            <FormField label="Phone">
              <Input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Market">
              <Select
                value={formData.market || ''}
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
                value={formData.priority || 'C'}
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
              value={formData.revenuePotential || 3}
              onChange={(e) => setFormData({ ...formData, revenuePotential: parseInt(e.target.value) })}
            >
              {REVENUE_POTENTIAL.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </Select>
          </FormField>

          <div className="form-row">
            <FormField label="Assigned Rep">
              <Select
                value={formData.assignedRep || ''}
                onChange={(e) => setFormData({ ...formData, assignedRep: e.target.value })}
              >
                <option value="">Unassigned</option>
                {teamMembers.map(member => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Status">
              <Select
                value={formData.status || ''}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="">No status</option>
                {ACCOUNT_STATUSES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField label="Notes">
            <Textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </FormField>

          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* Activity Modal */}
      <Modal
        isOpen={showActivityModal}
        onClose={() => setShowActivityModal(false)}
        title="Log Activity"
        size="medium"
      >
        <form onSubmit={handleAddActivity}>
          <FormField label="Activity Type" required>
            <Select
              value={activityData.type}
              onChange={(e) => setActivityData({ ...activityData, type: e.target.value })}
            >
              {ACTIVITY_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Notes" required>
            <Textarea
              value={activityData.notes}
              onChange={(e) => setActivityData({ ...activityData, notes: e.target.value })}
              placeholder="What happened?"
              required
            />
          </FormField>

          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowActivityModal(false)}>Cancel</Button>
            <Button type="submit">Log Activity</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Account"
        message={`Are you sure you want to delete ${account.name}? This action cannot be undone.`}
        confirmText="Delete"
      />

      {/* Contact Modal */}
      <Modal
        isOpen={showContactModal}
        onClose={() => {
          setShowContactModal(false);
          setEditingContact(null);
          setContactData({ name: '', email: '', phone: '', title: '', role: 'decision_maker' });
        }}
        title={editingContact ? 'Edit Contact' : 'Add Contact'}
        size="medium"
      >
        <form onSubmit={editingContact ? handleUpdateContact : handleAddContact}>
          <div className="form-row">
            <FormField label="Name" required>
              <Input
                value={contactData.name}
                onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
                placeholder="John Smith"
                required
              />
            </FormField>
            <FormField label="Title">
              <Input
                value={contactData.title}
                onChange={(e) => setContactData({ ...contactData, title: e.target.value })}
                placeholder="Marketing Director"
              />
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Email">
              <Input
                type="email"
                value={contactData.email}
                onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                placeholder="john@company.com"
              />
            </FormField>
            <FormField label="Phone">
              <Input
                type="tel"
                value={contactData.phone}
                onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
                placeholder="(555) 123-4567"
              />
            </FormField>
          </div>

          <FormField label="Role">
            <Select
              value={contactData.role}
              onChange={(e) => setContactData({ ...contactData, role: e.target.value })}
            >
              {CONTACT_ROLES.map(role => (
                <option key={role.value} value={role.value}>{role.label}</option>
              ))}
            </Select>
          </FormField>

          <div className="form-actions">
            <Button variant="ghost" onClick={() => {
              setShowContactModal(false);
              setEditingContact(null);
            }}>Cancel</Button>
            <Button type="submit">{editingContact ? 'Save Changes' : 'Add Contact'}</Button>
          </div>
        </form>
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        title="Change History"
        size="large"
      >
        {auditLogs.length === 0 ? (
          <p className="text-muted">No history available for this account.</p>
        ) : (
          <div className="history-list">
            {auditLogs.slice(0, 20).map(log => (
              <div key={log.id} className="history-item">
                <div className="history-timestamp">{formatDate(log.timestamp)} at {new Date(log.timestamp).toLocaleTimeString()}</div>
                <div className="history-action">
                  <span className={`history-badge ${log.action}`}>{log.action}</span>
                </div>
                {log.changes && (
                  <div className="history-changes">
                    {Object.entries(log.changes).filter(([key]) => !['id', 'createdAt', 'updatedAt'].includes(key)).slice(0, 5).map(([key, value]) => (
                      <div key={key} className="history-change">
                        <span className="history-field">{key}:</span>
                        <span className="history-value">{String(value || '—').slice(0, 50)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
