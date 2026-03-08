import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, Plus, Phone, Mail, MessageSquare, Calendar, Video } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { ACTIVITY_TYPES } from '../services/storage';
import { formatRelativeTime, cleanName } from '../utils/helpers';

const activityIcons = {
  'Call': Phone,
  'Email': Mail,
  'Meeting': Calendar,
  'Note': MessageSquare,
  'Demo': Video,
  'Follow-up': Calendar,
};

export default function ContactDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getContact,
    updateContact,
    deleteContact,
    companies,
    getContactActivities,
    addActivity,
  } = useData();

  const contact = getContact(id);
  const activities = getContactActivities(id);
  const company = contact?.companyId ? companies.find(c => c.id === contact.companyId) : null;

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [formData, setFormData] = useState(contact || {});
  const [activityData, setActivityData] = useState({
    type: 'Note',
    notes: '',
  });

  if (!contact) {
    return (
      <div>
        <Link to="/contacts" className="back-link">
          <ArrowLeft size={16} /> Back to Contacts
        </Link>
        <Card>
          <CardBody>
            <p>Contact not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  const handleUpdate = (e) => {
    e.preventDefault();
    updateContact(id, formData);
    setShowEditModal(false);
  };

  const handleDelete = () => {
    deleteContact(id);
    navigate('/contacts');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    addActivity({
      ...activityData,
      contactId: id,
    });
    setShowActivityModal(false);
    setActivityData({ type: 'Note', notes: '' });
  };

  return (
    <div>
      <Link to="/contacts" className="back-link">
        <ArrowLeft size={16} /> Back to Contacts
      </Link>

      <div className="detail-header">
        <div className="detail-title-section">
          <h1 className="detail-title">{contact.name}</h1>
          {contact.title && (
            <p className="detail-subtitle">{contact.title}</p>
          )}
        </div>
        <div className="detail-actions">
          <Button
            variant="secondary"
            icon={Edit2}
            onClick={() => {
              setFormData(contact);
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
              <h3>Contact Information</h3>
            </CardHeader>
            <CardBody>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Email</span>
                  <span className="info-value">
                    {contact.email ? (
                      <a href={`mailto:${contact.email}`}>{contact.email}</a>
                    ) : (
                      '—'
                    )}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Phone</span>
                  <span className="info-value">
                    {contact.phone ? (
                      <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                    ) : (
                      '—'
                    )}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Company</span>
                  <span className="info-value">
                    {company ? (
                      <Link to={`/companies/${company.id}`}>{cleanName(company.name)}</Link>
                    ) : (
                      '—'
                    )}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Title</span>
                  <span className="info-value">{contact.title || '—'}</span>
                </div>
              </div>
              {contact.notes && (
                <div className="info-item mt-4">
                  <span className="info-label">Notes</span>
                  <span className="info-value">{contact.notes}</span>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3>Activity</h3>
              <Button
                size="small"
                icon={Plus}
                onClick={() => setShowActivityModal(true)}
              >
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
                            <span className="activity-time">
                              {formatRelativeTime(activity.createdAt)}
                            </span>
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
          <Card>
            <CardHeader>
              <h3>Quick Actions</h3>
            </CardHeader>
            <CardBody>
              <div className="flex flex-col gap-2">
                {contact.email && (
                  <Button
                    variant="outline"
                    icon={Mail}
                    onClick={() => window.location.href = `mailto:${contact.email}`}
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    Send Email
                  </Button>
                )}
                {contact.phone && (
                  <Button
                    variant="outline"
                    icon={Phone}
                    onClick={() => window.location.href = `tel:${contact.phone}`}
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
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Contact"
        size="medium"
      >
        <form onSubmit={handleUpdate}>
          <FormField label="Name" required>
            <Input
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </FormField>

          <div className="form-row">
            <FormField label="Title">
              <Input
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </FormField>

            <FormField label="Company">
              <Select
                value={formData.companyId || ''}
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

          <FormField label="Notes">
            <Textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </FormField>

          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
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
            <Button variant="ghost" onClick={() => setShowActivityModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Log Activity</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Contact"
        message={`Are you sure you want to delete ${contact.name}? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
}
