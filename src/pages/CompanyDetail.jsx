import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, Plus, Globe, MapPin, Users, DollarSign } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { INDUSTRIES } from '../services/storage';
import { formatCurrency, cleanName } from '../utils/helpers';

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getCompany,
    updateCompany,
    deleteCompany,
    getCompanyContacts,
    getCompanyDeals,
  } = useData();

  const company = getCompany(id);
  const companyContacts = getCompanyContacts(id);
  const companyDeals = getCompanyDeals(id);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [formData, setFormData] = useState(company || {});

  if (!company) {
    return (
      <div>
        <Link to="/companies" className="back-link">
          <ArrowLeft size={16} /> Back to Companies
        </Link>
        <Card>
          <CardBody>
            <p>Company not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  const handleUpdate = (e) => {
    e.preventDefault();
    updateCompany(id, formData);
    setShowEditModal(false);
  };

  const handleDelete = () => {
    deleteCompany(id);
    navigate('/companies');
  };

  const totalDealValue = companyDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

  return (
    <div>
      <Link to="/companies" className="back-link">
        <ArrowLeft size={16} /> Back to Companies
      </Link>

      <div className="detail-header">
        <div className="detail-title-section">
          <h1 className="detail-title">{cleanName(company.name)}</h1>
          <div className="detail-subtitle flex items-center gap-4">
            {company.market && (
              <span>
                <MapPin size={14} style={{ display: 'inline', marginRight: 4 }} />
                {company.market}
              </span>
            )}
            {company.industry && <Badge variant="gray">{company.industry}</Badge>}
          </div>
        </div>
        <div className="detail-actions">
          <Button
            variant="secondary"
            icon={Edit2}
            onClick={() => {
              setFormData(company);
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
              <h3>Company Information</h3>
            </CardHeader>
            <CardBody>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Website</span>
                  <span className="info-value">
                    {company.website ? (
                      <a href={company.website} target="_blank" rel="noopener noreferrer">
                        {company.website.replace(/^https?:\/\//, '')}
                      </a>
                    ) : (
                      '—'
                    )}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Market</span>
                  <span className="info-value">{company.market || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Industry</span>
                  <span className="info-value">{company.industry || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Total Deal Value</span>
                  <span className="info-value">{formatCurrency(totalDealValue)}</span>
                </div>
              </div>
              {company.notes && (
                <div className="info-item mt-4">
                  <span className="info-label">Notes</span>
                  <span className="info-value">{company.notes}</span>
                </div>
              )}
            </CardBody>
          </Card>

          <Card className="detail-section">
            <CardHeader>
              <h3>Contacts ({companyContacts.length})</h3>
              <Button
                size="small"
                icon={Plus}
                onClick={() => navigate('/contacts')}
              >
                Add Contact
              </Button>
            </CardHeader>
            <CardBody>
              {companyContacts.length === 0 ? (
                <p className="text-muted">No contacts associated with this company.</p>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Title</th>
                        <th>Email</th>
                      </tr>
                    </thead>
                    <tbody>
                      {companyContacts.map(contact => (
                        <tr
                          key={contact.id}
                          className="table-row-clickable"
                          onClick={() => navigate(`/contacts/${contact.id}`)}
                        >
                          <td>{contact.name}</td>
                          <td>{contact.title || '—'}</td>
                          <td>{contact.email || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3>Deals ({companyDeals.length})</h3>
              <Button
                size="small"
                icon={Plus}
                onClick={() => navigate('/deals')}
              >
                Add Deal
              </Button>
            </CardHeader>
            <CardBody>
              {companyDeals.length === 0 ? (
                <p className="text-muted">No deals associated with this company.</p>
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
                      {companyDeals.map(deal => (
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
        </div>

        <div>
          <Card>
            <CardHeader>
              <h3>Summary</h3>
            </CardHeader>
            <CardBody>
              <div className="info-item mb-4">
                <span className="info-label">Contacts</span>
                <span className="info-value" style={{ fontSize: 24, fontWeight: 600 }}>
                  {companyContacts.length}
                </span>
              </div>
              <div className="info-item mb-4">
                <span className="info-label">Open Deals</span>
                <span className="info-value" style={{ fontSize: 24, fontWeight: 600 }}>
                  {companyDeals.filter(d => !['Closed-Won', 'Closed-Lost'].includes(d.stage)).length}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Total Pipeline Value</span>
                <span className="info-value" style={{ fontSize: 24, fontWeight: 600, color: 'var(--primary)' }}>
                  {formatCurrency(totalDealValue)}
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
        title="Edit Company"
        size="medium"
      >
        <form onSubmit={handleUpdate}>
          <FormField label="Company Name" required>
            <Input
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </FormField>

          <div className="form-row">
            <FormField label="Market / City">
              <Input
                value={formData.market || ''}
                onChange={(e) => setFormData({ ...formData, market: e.target.value })}
              />
            </FormField>

            <FormField label="Industry">
              <Select
                value={formData.industry || ''}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              >
                <option value="">Select an industry</option>
                {INDUSTRIES.map(industry => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField label="Website">
            <Input
              type="url"
              value={formData.website || ''}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            />
          </FormField>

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

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Company"
        message={`Are you sure you want to delete ${cleanName(company.name)}? This will also remove all associated deals. This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
}
