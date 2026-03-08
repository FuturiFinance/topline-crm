import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Building2, Globe, MapPin, Users } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { INDUSTRIES } from '../services/storage';
import { searchFilter, cleanName } from '../utils/helpers';

export default function Companies() {
  const navigate = useNavigate();
  const { companies, contacts, addCompany, getCompanyContacts } = useData();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    market: '',
    industry: '',
    website: '',
    notes: '',
  });

  const filteredCompanies = searchFilter(companies, search, ['name', 'market', 'industry']);

  const handleSubmit = (e) => {
    e.preventDefault();
    addCompany(formData);
    setShowModal(false);
    setFormData({ name: '', market: '', industry: '', website: '', notes: '' });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Companies</h1>
        <div className="page-actions">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search companies..."
          />
          <Button icon={Plus} onClick={() => setShowModal(true)}>
            Add Company
          </Button>
        </div>
      </div>

      {companies.length === 0 ? (
        <Card>
          <EmptyState
            icon={Building2}
            title="No companies yet"
            description="Add your first company to start tracking accounts."
            action={
              <Button icon={Plus} onClick={() => setShowModal(true)}>
                Add Company
              </Button>
            }
          />
        </Card>
      ) : filteredCompanies.length === 0 ? (
        <Card>
          <EmptyState
            icon={Building2}
            title="No companies found"
            description="Try adjusting your search terms."
          />
        </Card>
      ) : (
        <div className="list-grid">
          {filteredCompanies.map(company => {
            const contactCount = getCompanyContacts(company.id).length;
            return (
              <Card
                key={company.id}
                className="list-item-card"
                onClick={() => navigate(`/companies/${company.id}`)}
              >
                <div className="list-item-header">
                  <div>
                    <div className="list-item-title">{cleanName(company.name)}</div>
                    {company.market && (
                      <div className="list-item-subtitle">
                        <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                        {company.market}
                      </div>
                    )}
                  </div>
                  {company.industry && (
                    <Badge variant="gray">{company.industry}</Badge>
                  )}
                </div>
                <div className="list-item-meta">
                  {company.website && (
                    <span>
                      <Globe size={14} />
                      {company.website.replace(/^https?:\/\//, '')}
                    </span>
                  )}
                  <span>
                    <Users size={14} />
                    {contactCount} contact{contactCount !== 1 ? 's' : ''}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add Company"
        size="medium"
      >
        <form onSubmit={handleSubmit}>
          <FormField label="Company Name" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </FormField>

          <div className="form-row">
            <FormField label="Market / City">
              <Input
                value={formData.market}
                onChange={(e) => setFormData({ ...formData, market: e.target.value })}
                placeholder="e.g. Dallas, TX"
              />
            </FormField>

            <FormField label="Industry">
              <Select
                value={formData.industry}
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
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              placeholder="https://example.com"
            />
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
            <Button type="submit">Add Company</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
