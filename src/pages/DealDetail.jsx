import { useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, Plus, Phone, Mail, MessageSquare, Calendar, Video, DollarSign, MapPin, FileText, Printer } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { DEAL_STAGES, PRODUCTS, ACTIVITY_TYPES, MARKETS } from '../services/storage';
import { formatCurrency, formatDate, formatRelativeTime, cleanName } from '../utils/helpers';

const activityIcons = {
  'Call': Phone,
  'Email': Mail,
  'Meeting': Calendar,
  'Note': MessageSquare,
  'Demo': Video,
  'Follow-up': Calendar,
};

export default function DealDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getDeal,
    updateDeal,
    deleteDeal,
    companies,
    accounts,
    getDealActivities,
    addActivity,
    teamMembers,
  } = useData();

  const deal = getDeal(id);
  const activities = getDealActivities(id);
  const company = deal?.companyId ? companies.find(c => c.id === deal.companyId) : null;
  const account = deal?.accountId ? accounts.find(a => a.id === deal.accountId) : null;

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [formData, setFormData] = useState(deal || {});
  const [activityData, setActivityData] = useState({
    type: 'Note',
    notes: '',
  });
  const proposalRef = useRef(null);

  const handlePrintProposal = () => {
    const printWindow = window.open('', '_blank');
    const proposalContent = proposalRef.current?.innerHTML;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Proposal - ${account?.name || company?.name || 'Client'}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
            .proposal-header { display: flex; justify-content: space-between; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #22C55E; }
            .proposal-logo { font-size: 28px; font-weight: 800; color: #111827; }
            .proposal-logo span { color: #22C55E; }
            .proposal-date { color: #6B7280; }
            .proposal-section { margin-bottom: 24px; }
            .proposal-section h3 { font-size: 14px; color: #6B7280; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
            .proposal-client { font-size: 24px; font-weight: 600; margin-bottom: 8px; }
            .proposal-table { width: 100%; border-collapse: collapse; }
            .proposal-table th, .proposal-table td { padding: 12px; text-align: left; border-bottom: 1px solid #E5E7EB; }
            .proposal-table th { background: #F9FAFB; font-weight: 600; color: #374151; }
            .proposal-total { font-size: 24px; font-weight: 700; color: #22C55E; }
            .proposal-footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #E5E7EB; display: flex; justify-content: space-between; }
            .proposal-signature { width: 200px; border-top: 1px solid #000; padding-top: 8px; font-size: 12px; }
          </style>
        </head>
        <body>${proposalContent}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (!deal) {
    return (
      <div>
        <Link to="/deals" className="back-link">
          <ArrowLeft size={16} /> Back to Deals
        </Link>
        <Card>
          <CardBody>
            <p>Deal not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  const handleUpdate = (e) => {
    e.preventDefault();
    updateDeal(id, {
      ...formData,
      value: parseFloat(formData.value) || 0,
    });
    setShowEditModal(false);
  };

  const handleDelete = () => {
    deleteDeal(id);
    navigate('/deals');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    addActivity({
      ...activityData,
      dealId: id,
    });
    setShowActivityModal(false);
    setActivityData({ type: 'Note', notes: '' });
  };

  const handleStageChange = (newStage) => {
    updateDeal(id, { stage: newStage });
  };

  return (
    <div>
      <Link to="/deals" className="back-link">
        <ArrowLeft size={16} /> Back to Deals
      </Link>

      <div className="detail-header">
        <div className="detail-title-section">
          <h1 className="detail-title">{formatCurrency(deal.value)}</h1>
          <p className="detail-subtitle">
            {account ? (
              <Link to={`/accounts/${account.id}`}>{account.name}</Link>
            ) : company ? (
              <Link to={`/companies/${company.id}`}>{cleanName(company.name)}</Link>
            ) : (
              'No Account/Company'
            )}
            {deal.product && ` • ${deal.product}`}
            {deal.market && ` • ${deal.market}`}
          </p>
        </div>
        <div className="detail-actions">
          <Button
            variant="primary"
            icon={FileText}
            onClick={() => setShowProposalModal(true)}
          >
            Generate Proposal
          </Button>
          <Button
            variant="secondary"
            icon={Edit2}
            onClick={() => {
              setFormData(deal);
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
      <Card className="mb-6">
        <CardBody>
          <div className="flex gap-2" style={{ overflowX: 'auto' }}>
            {DEAL_STAGES.map((stage, index) => {
              const isActive = stage === deal.stage;
              const isPast = DEAL_STAGES.indexOf(deal.stage) > index;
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
          </div>
        </CardBody>
      </Card>

      <div className="detail-grid">
        <div>
          <Card className="detail-section">
            <CardHeader>
              <h3>Deal Information</h3>
            </CardHeader>
            <CardBody>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Value</span>
                  <span className="info-value" style={{ fontSize: 20, fontWeight: 600, color: 'var(--primary)' }}>
                    {formatCurrency(deal.value)}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Stage</span>
                  <span className="info-value">
                    <Badge type="stage">{deal.stage}</Badge>
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Account</span>
                  <span className="info-value">
                    {account ? (
                      <Link to={`/accounts/${account.id}`}>{account.name}</Link>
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
                  <span className="info-label">Product</span>
                  <span className="info-value">{deal.product || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Market</span>
                  <span className="info-value">{deal.market || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Flight Start</span>
                  <span className="info-value">
                    {deal.flightStartDate ? formatDate(deal.flightStartDate) : '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Flight End</span>
                  <span className="info-value">
                    {deal.flightEndDate ? formatDate(deal.flightEndDate) : '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Expected Close Date</span>
                  <span className="info-value">
                    {deal.closeDate ? formatDate(deal.closeDate) : '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Owner</span>
                  <span className="info-value">{deal.owner || '—'}</span>
                </div>
              </div>
              {deal.notes && (
                <div className="info-item mt-4">
                  <span className="info-label">Notes</span>
                  <span className="info-value">{deal.notes}</span>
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
          <Card className="mb-4">
            <CardHeader>
              <h3>Quick Actions</h3>
            </CardHeader>
            <CardBody>
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  icon={Plus}
                  onClick={() => setShowActivityModal(true)}
                  style={{ width: '100%', justifyContent: 'flex-start' }}
                >
                  Log Activity
                </Button>
                {deal.stage !== 'Closed-Won' && (
                  <Button
                    variant="success"
                    icon={DollarSign}
                    onClick={() => handleStageChange('Closed-Won')}
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    Mark as Won
                  </Button>
                )}
                {deal.stage !== 'Closed-Lost' && (
                  <Button
                    variant="ghost"
                    onClick={() => handleStageChange('Closed-Lost')}
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    Mark as Lost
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
                <span className="info-value">{formatDate(deal.createdAt)}</span>
              </div>
              {deal.updatedAt && (
                <div className="info-item">
                  <span className="info-label">Last Updated</span>
                  <span className="info-value">{formatRelativeTime(deal.updatedAt)}</span>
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
        title="Edit Deal"
        size="large"
      >
        <form onSubmit={handleUpdate}>
          <div className="form-row">
            <FormField label="Account">
              <Select
                value={formData.accountId || ''}
                onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
              >
                <option value="">Select an account</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} {acc.company ? `(${acc.company})` : ''}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Company">
              <Select
                value={formData.companyId || ''}
                onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
              >
                <option value="">Select a company</option>
                {companies.map(comp => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Deal Value" required>
              <Input
                type="number"
                value={formData.value || ''}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                min="0"
                required
              />
            </FormField>

            <FormField label="Product">
              <Select
                value={formData.product || ''}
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
                value={formData.market || ''}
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
                value={formData.stage || '1 Initial Contact'}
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
                value={formData.flightStartDate || ''}
                onChange={(e) => setFormData({ ...formData, flightStartDate: e.target.value })}
              />
            </FormField>

            <FormField label="Flight End Date">
              <Input
                type="date"
                value={formData.flightEndDate || ''}
                onChange={(e) => setFormData({ ...formData, flightEndDate: e.target.value })}
              />
            </FormField>
          </div>

          <div className="form-row">
            <FormField label="Expected Close Date">
              <Input
                type="date"
                value={formData.closeDate || ''}
                onChange={(e) => setFormData({ ...formData, closeDate: e.target.value })}
              />
            </FormField>

            <FormField label="Owner">
              <Select
                value={formData.assignedRep || formData.owner || ''}
                onChange={(e) => setFormData({
                  ...formData,
                  assignedRep: e.target.value,
                  owner: teamMembers.find(m => m.id === e.target.value)?.name || e.target.value
                })}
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
        title="Delete Deal"
        message="Are you sure you want to delete this deal? This action cannot be undone."
        confirmText="Delete"
      />

      {/* Proposal Modal */}
      <Modal
        isOpen={showProposalModal}
        onClose={() => setShowProposalModal(false)}
        title="Proposal Preview"
        size="large"
      >
        <div ref={proposalRef}>
          <div className="proposal-header">
            <div>
              <div className="proposal-logo">
                <span style={{ color: '#22C55E' }}>≡</span> TopLine
              </div>
              <div style={{ color: '#6B7280', marginTop: 4 }}>Media Advertising Proposal</div>
            </div>
            <div className="proposal-date">
              <div>Date: {formatDate(new Date().toISOString())}</div>
              <div>Proposal #: {deal.id?.slice(-8).toUpperCase()}</div>
            </div>
          </div>

          <div className="proposal-section">
            <h3>Prepared For</h3>
            <div className="proposal-client">{account?.name || company?.name || 'Client'}</div>
            {account?.company && <div style={{ color: '#6B7280' }}>{account.company}</div>}
            {(account?.email || company?.email) && (
              <div style={{ color: '#6B7280', marginTop: 4 }}>{account?.email || company?.email}</div>
            )}
          </div>

          <div className="proposal-section">
            <h3>Campaign Details</h3>
            <table className="proposal-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Product</td>
                  <td>{deal.product || '—'}</td>
                </tr>
                <tr>
                  <td>Market</td>
                  <td>{deal.market || '—'}</td>
                </tr>
                <tr>
                  <td>Flight Dates</td>
                  <td>
                    {deal.flightStartDate || deal.flightEndDate ? (
                      <>
                        {deal.flightStartDate ? formatDate(deal.flightStartDate) : 'TBD'}
                        {' to '}
                        {deal.flightEndDate ? formatDate(deal.flightEndDate) : 'TBD'}
                      </>
                    ) : 'To be determined'}
                  </td>
                </tr>
                <tr>
                  <td>Close Date</td>
                  <td>{deal.closeDate ? formatDate(deal.closeDate) : 'TBD'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="proposal-section">
            <h3>Investment</h3>
            <table className="proposal-table">
              <tbody>
                <tr>
                  <td><strong>Total Campaign Value</strong></td>
                  <td className="proposal-total">{formatCurrency(deal.value)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {deal.notes && (
            <div className="proposal-section">
              <h3>Additional Notes</h3>
              <p style={{ color: '#4B5563' }}>{deal.notes}</p>
            </div>
          )}

          <div className="proposal-footer">
            <div>
              <div style={{ fontWeight: 600 }}>Account Executive</div>
              <div style={{ color: '#6B7280' }}>{deal.owner || 'Your Sales Rep'}</div>
            </div>
            <div className="proposal-signature">
              Client Signature
            </div>
          </div>
        </div>

        <div className="form-actions" style={{ marginTop: 24 }}>
          <Button variant="ghost" onClick={() => setShowProposalModal(false)}>
            Close
          </Button>
          <Button icon={Printer} onClick={handlePrintProposal}>
            Print / Save PDF
          </Button>
        </div>
      </Modal>
    </div>
  );
}
