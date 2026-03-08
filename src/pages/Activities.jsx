import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Mail, MessageSquare, Calendar, Video, Activity, AlertTriangle, CheckCircle, Clock, Plus, Bell } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { formatRelativeTime, formatDate } from '../utils/helpers';

const activityIcons = {
  'Call': Phone,
  'Email': Mail,
  'Meeting': Calendar,
  'Note': MessageSquare,
  'Demo': Video,
  'Follow-up': Calendar,
};

const ACTIVITY_FILTERS = ['All', 'Call', 'Email', 'Meeting', 'Note', 'Demo', 'Follow-up'];

export default function Activities() {
  const navigate = useNavigate();
  const {
    activities,
    accounts,
    leads,
    deals,
    companies,
    reminders,
    getOverdueReminders,
    getDueTodayReminders,
    getUpcomingReminders,
    addReminder,
    completeReminder,
    deleteReminder,
  } = useData();
  const [filter, setFilter] = useState('All');
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderData, setReminderData] = useState({
    title: '',
    description: '',
    dueDate: '',
    entityType: '',
    entityId: '',
  });

  const overdueReminders = getOverdueReminders();
  const dueTodayReminders = getDueTodayReminders();
  const upcomingReminders = getUpcomingReminders(7);

  const handleAddReminder = (e) => {
    e.preventDefault();
    addReminder(reminderData);
    setReminderData({ title: '', description: '', dueDate: '', entityType: '', entityId: '' });
    setShowReminderModal(false);
  };

  const handleCompleteReminder = (id) => {
    completeReminder(id);
  };

  const handleDeleteReminder = (id) => {
    if (confirm('Delete this reminder?')) {
      deleteReminder(id);
    }
  };

  const getEntityLink = (reminder) => {
    if (reminder.entityType === 'account') return `/accounts/${reminder.entityId}`;
    if (reminder.entityType === 'lead') return `/leads/${reminder.entityId}`;
    if (reminder.entityType === 'deal') return `/deals/${reminder.entityId}`;
    return null;
  };

  const getEntityName = (reminder) => {
    if (reminder.entityType === 'account') {
      const account = accounts.find(a => a.id === reminder.entityId);
      return account?.name;
    }
    if (reminder.entityType === 'lead') {
      const lead = leads.find(l => l.id === reminder.entityId);
      return lead?.name;
    }
    if (reminder.entityType === 'deal') {
      const deal = deals.find(d => d.id === reminder.entityId);
      return deal?.product || 'Deal';
    }
    return null;
  };

  const sortedActivities = [...activities]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const filteredActivities = filter === 'All'
    ? sortedActivities
    : sortedActivities.filter(a => a.type === filter);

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
    const company = companies.find(c => c.id === deal.companyId);
    const account = accounts.find(a => a.id === deal.accountId);
    return {
      id: deal.id,
      name: account?.name || company?.name || 'Unknown',
    };
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Activity Log</h1>
        <div className="page-actions">
          <Button variant="primary" icon={Plus} onClick={() => setShowReminderModal(true)}>
            Add Reminder
          </Button>
        </div>
      </div>

      {/* Reminders Section */}
      {(overdueReminders.length > 0 || dueTodayReminders.length > 0) && (
        <div className="reminders-section mb-4">
          {/* Overdue Reminders */}
          {overdueReminders.length > 0 && (
            <Card className="mb-4" style={{ borderLeft: '4px solid var(--danger)' }}>
              <CardHeader>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--danger)' }}>
                  <AlertTriangle size={18} />
                  <h3>Overdue ({overdueReminders.length})</h3>
                </div>
              </CardHeader>
              <CardBody>
                <div className="task-list">
                  {overdueReminders.map(reminder => (
                    <div key={reminder.id} className="task-item overdue">
                      <button
                        className="task-checkbox"
                        onClick={() => handleCompleteReminder(reminder.id)}
                        title="Mark complete"
                      />
                      <div className="task-content">
                        <div className="task-title">{reminder.title}</div>
                        {reminder.description && (
                          <div className="task-description">{reminder.description}</div>
                        )}
                        <div className="task-meta">
                          <span className="task-due">Due {formatDate(reminder.dueDate)}</span>
                          {getEntityLink(reminder) && (
                            <Link to={getEntityLink(reminder)} className="task-entity">
                              {getEntityName(reminder)}
                            </Link>
                          )}
                        </div>
                      </div>
                      <button
                        className="icon-btn danger"
                        onClick={() => handleDeleteReminder(reminder.id)}
                        title="Delete"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}

          {/* Due Today */}
          {dueTodayReminders.length > 0 && (
            <Card className="mb-4" style={{ borderLeft: '4px solid var(--warning)' }}>
              <CardHeader>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--warning)' }}>
                  <Clock size={18} />
                  <h3>Due Today ({dueTodayReminders.length})</h3>
                </div>
              </CardHeader>
              <CardBody>
                <div className="task-list">
                  {dueTodayReminders.map(reminder => (
                    <div key={reminder.id} className="task-item today">
                      <button
                        className="task-checkbox"
                        onClick={() => handleCompleteReminder(reminder.id)}
                        title="Mark complete"
                      />
                      <div className="task-content">
                        <div className="task-title">{reminder.title}</div>
                        {reminder.description && (
                          <div className="task-description">{reminder.description}</div>
                        )}
                        <div className="task-meta">
                          {getEntityLink(reminder) && (
                            <Link to={getEntityLink(reminder)} className="task-entity">
                              {getEntityName(reminder)}
                            </Link>
                          )}
                        </div>
                      </div>
                      <button
                        className="icon-btn danger"
                        onClick={() => handleDeleteReminder(reminder.id)}
                        title="Delete"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="tabs">
        {ACTIVITY_FILTERS.map(type => (
          <button
            key={type}
            className={`tab ${filter === type ? 'active' : ''}`}
            onClick={() => setFilter(type)}
          >
            {type}
          </button>
        ))}
      </div>

      {activities.length === 0 ? (
        <Card>
          <EmptyState
            icon={Activity}
            title="No activities yet"
            description="Activities will appear here as you log calls, emails, meetings, and notes."
          />
        </Card>
      ) : filteredActivities.length === 0 ? (
        <Card>
          <EmptyState
            icon={Activity}
            title={`No ${filter.toLowerCase()} activities`}
            description="Try selecting a different filter."
          />
        </Card>
      ) : (
        <Card>
          <CardBody>
            <div className="activity-timeline">
              {filteredActivities.map(activity => {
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
                        <Badge type="activity">{activity.type}</Badge>
                        <span className="activity-time">
                          {formatRelativeTime(activity.createdAt)}
                        </span>
                      </div>
                      <p className="activity-text">{activity.notes}</p>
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
          </CardBody>
        </Card>
      )}

      {/* Reminder Modal */}
      <Modal
        isOpen={showReminderModal}
        onClose={() => setShowReminderModal(false)}
        title="Add Reminder"
        size="medium"
      >
        <form onSubmit={handleAddReminder}>
          <FormField label="Title" required>
            <Input
              value={reminderData.title}
              onChange={(e) => setReminderData({ ...reminderData, title: e.target.value })}
              placeholder="Follow up with client"
              required
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={reminderData.description}
              onChange={(e) => setReminderData({ ...reminderData, description: e.target.value })}
              placeholder="Details about this reminder..."
            />
          </FormField>

          <FormField label="Due Date" required>
            <Input
              type="date"
              value={reminderData.dueDate}
              onChange={(e) => setReminderData({ ...reminderData, dueDate: e.target.value })}
              required
            />
          </FormField>

          <div className="form-row">
            <FormField label="Link to">
              <Select
                value={reminderData.entityType}
                onChange={(e) => setReminderData({ ...reminderData, entityType: e.target.value, entityId: '' })}
              >
                <option value="">None</option>
                <option value="account">Account</option>
                <option value="lead">Lead</option>
                <option value="deal">Deal</option>
              </Select>
            </FormField>
            {reminderData.entityType && (
              <FormField label={`Select ${reminderData.entityType}`}>
                <Select
                  value={reminderData.entityId}
                  onChange={(e) => setReminderData({ ...reminderData, entityId: e.target.value })}
                >
                  <option value="">Select...</option>
                  {reminderData.entityType === 'account' && accounts.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                  {reminderData.entityType === 'lead' && leads.map(l => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                  {reminderData.entityType === 'deal' && deals.map(d => (
                    <option key={d.id} value={d.id}>{d.product || 'Deal'}</option>
                  ))}
                </Select>
              </FormField>
            )}
          </div>

          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowReminderModal(false)}>Cancel</Button>
            <Button type="submit">Add Reminder</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
