import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, Plus, Phone, Mail, MessageSquare, Calendar, Video, UserCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { ACTIVITY_TYPES, LEAD_STAGES, LEAD_SOURCES, INDUSTRIES, MARKETS } from '../services/storage';
import { formatRelativeTime, formatDate } from '../utils/helpers';

const activityIcons = {
  'Call': Phone,
  'Email': Mail,
  'Meeting': Calendar,
  'Note': MessageSquare,
  'Demo': Video,
  'Follow-up': Calendar,
};

const stageColors = {
  'New': 'blue',
  'Contacted': 'cyan',
  'Qualified': 'yellow',
  'Converted': 'green',
  'Disqualified': 'gray',
};

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getLead,
    updateLead,
    deleteLead,
    getLeadActivities,
    addActivity,
    convertLeadToAccount,
    teamMembers,
  } = useData();

  const lead = getLead(id);
  const activities = getLeadActivities(id);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showConvertDialog, setShowConvertDialog] = useState(false);
  const [formData, setFormData] = useState(lead || {});
  const [activityData, setActivityData] = useState({
    type: 'Call',
    notes: '',
  });

  if (!lead) {
    return (
      <div>
        <Link to="/leads" className="back-link">
          <ArrowLeft size={16} /> Back to Leads
        </Link>
        <Card>
          <CardBody>
            <p>Lead not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  const handleUpdate = (e) => {
    e.preventDefault();
    updateLead(id, formData);
    setShowEditModal(false);
  };

  const handleDelete = () => {
    deleteLead(id);
    navigate('/leads');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    addActivity({
      ...activityData,
      leadId: id,
      market: lead.market,
    });
    setShowActivityModal(false);
    setActivityData({ type: 'Call', notes: '' });
  };

  const handleStageChange = (newStage) => {
    updateLead(id, { stage: newStage });
  };

  const handleConvert = () => {
    const newAccount = convertLeadToAccount(id);
    if (newAccount) {
      navigate(`/accounts/${newAccount.id}`);
    }
    setShowConvertDialog(false);
  };

  const isActive = !['Converted', 'Disqualified'].includes(lead.stage);

  return (
    <div>
      <Link to="/leads" className="back-link">
        <ArrowLeft size={16} /> Back to Leads
      </Link>

      <div className="detail-header">
        <div className="detail-title-section">
          <h1 className="detail-title">{lead.name}</h1>
          <p className="detail-subtitle">
            {lead.company && <span>{lead.company}</span>}
            {lead.source && <span> via {lead.source}</span>}
          </p>
        </div>
        <div className="detail-actions">
          {isActive && (
            <Button
              variant="success"
              icon={UserCheck}
              onClick={() => setShowConvertDialog(true)}
            >
              Convert to Account
            </Button>
          )}
          <Button
            variant="secondary"
            icon={Edit2}
            onClick={() => {
              setFormData(lead);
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

      {/* Stage Progress */}
      {isActive && (
        <Card className="mb-6">
          <CardBody>
            <div className="flex gap-2" style={{ overflowX: 'auto' }}>
              {LEAD_STAGES.filter(s => s !== 'Converted' && s !== 'Disqualified').map((stage, index) => {
                const isActive = stage === lead.stage;
                const isPast = LEAD_STAGES.indexOf(lead.stage) > index;
                return (
                  <button
                    key={stage}
                    className={`btn btn-small ${isActive ? 'btn-primary' : isPast ? 'btn-secondary' : 'btn-outline'}`}
                    onClick={() => handleStageChange(stage)}
                    style={{ flex: '1 1 auto', minWidth: 'fit-content' }}
                  >
                    {stage}
                  </button>
                );
              })}
              <button
                className="btn btn-small btn-outline"
                onClick={() => handleStageChange('Disqualified')}
                style={{ color: 'var(--gray-500)' }}
              >
                Disqualify
              </button>
            </div>
          </CardBody>
        </Card>
      )}

      <div className="detail-grid">
        <div>
          <Card className="detail-section">
            <CardHeader>
              <h3>Lead Information</h3>
              <Badge variant={stageColors[lead.stage]}>{lead.stage}</Badge>
            </CardHeader>
            <CardBody>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Email</span>
                  <span className="info-value">
                    {lead.email ? (
                      <a href={`mailto:${lead.email}`}>{lead.email}</a>
                    ) : '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Phone</span>
                  <span className="info-value">
                    {lead.phone ? (
                      <a href={`tel:${lead.phone}`}>{lead.phone}</a>
                    ) : '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Company</span>
                  <span className="info-value">{lead.company || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Title</span>
                  <span className="info-value">{lead.title || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Market</span>
                  <span className="info-value">{lead.market || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Industry</span>
                  <span className="info-value">{lead.industry || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Source</span>
                  <span className="info-value">{lead.source || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Created</span>
                  <span className="info-value">{formatDate(lead.createdAt)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Assigned Rep</span>
                  <span className="info-value">
                    {lead.assignedRep ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar small">
                          {teamMembers.find(m => m.id === lead.assignedRep)?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
                        </div>
                        {teamMembers.find(m => m.id === lead.assignedRep)?.name || 'Unknown'}
                      </div>
                    ) : '—'}
                  </span>
                </div>
              </div>
              {lead.notes && (
                <div className="info-item mt-4">
                  <span className="info-label">Notes</span>
                  <span className="info-value">{lead.notes}</span>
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
                        <div className={`activity-icon ${activity.type.toLowerCase()}`}>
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
                {lead.email && (
                  <Button
                    variant="outline"
                    icon={Mail}
                    onClick={() => window.location.href = `mailto:${lead.email}`}
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    Send Email
                  </Button>
                )}
                {lead.phone && (
                  <Button
                    variant="outline"
                    icon={Phone}
                    onClick={() => window.location.href = `tel:${lead.phone}`}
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
                {isActive && (
                  <Button
                    variant="success"
                    icon={UserCheck}
                    onClick={() => setShowConvertDialog(true)}
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    Convert to Account
                  </Button>
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3>Timeline</h3>
            </CardHeader>
            <CardBody>
              <div className="info-item mb-3">
                <span className="info-label">Created</span>
                <span className="info-value">{formatDate(lead.createdAt)}</span>
              </div>
              {lead.updatedAt && (
                <div className="info-item">
                  <span className="info-label">Last Updated</span>
                  <span className="info-value">{formatRelativeTime(lead.updatedAt)}</span>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Lead"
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
            <FormField label="Company">
              <Input
                value={formData.company || ''}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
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
            <FormField label="Source">
              <Select
                value={formData.source || ''}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              >
                <option value="">Select source</option>
                {LEAD_SOURCES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Stage">
              <Select
                value={formData.stage || 'New'}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
              >
                {LEAD_STAGES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </FormField>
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

      {/* Convert Confirmation */}
      <ConfirmDialog
        isOpen={showConvertDialog}
        onClose={() => setShowConvertDialog(false)}
        onConfirm={handleConvert}
        title="Convert Lead to Account"
        message={`Convert ${lead.name} to an active account? This will create a new account with this lead's information.`}
        confirmText="Convert"
        variant="primary"
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Lead"
        message={`Are you sure you want to delete ${lead.name}? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
}
