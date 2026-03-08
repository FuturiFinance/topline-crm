import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Mail, Phone, Building2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import { FormField, Input, Select, Textarea } from '../components/FormField';
import { searchFilter, cleanName } from '../utils/helpers';

export default function Contacts() {
  const navigate = useNavigate();
  const { contacts, companies, addContact } = useData();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    companyId: '',
    email: '',
    phone: '',
    notes: '',
  });

  const filteredContacts = searchFilter(contacts, search, ['name', 'title', 'email', 'company']);

  const handleSubmit = (e) => {
    e.preventDefault();
    addContact(formData);
    setShowModal(false);
    setFormData({ name: '', title: '', companyId: '', email: '', phone: '', notes: '' });
  };

  const getCompanyName = (companyId) => {
    const company = companies.find(c => c.id === companyId);
    return company ? cleanName(company.name) : '';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Contacts</h1>
        <div className="page-actions">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search contacts..."
          />
          <Button icon={Plus} onClick={() => setShowModal(true)}>
            Add Contact
          </Button>
        </div>
      </div>

      {contacts.length === 0 ? (
        <Card>
          <EmptyState
            icon={Users}
            title="No contacts yet"
            description="Add your first contact to get started tracking your relationships."
            action={
              <Button icon={Plus} onClick={() => setShowModal(true)}>
                Add Contact
              </Button>
            }
          />
        </Card>
      ) : filteredContacts.length === 0 ? (
        <Card>
          <EmptyState
            icon={Users}
            title="No contacts found"
            description="Try adjusting your search terms."
          />
        </Card>
      ) : (
        <div className="list-grid">
          {filteredContacts.map(contact => (
            <Card
              key={contact.id}
              className="list-item-card"
              onClick={() => navigate(`/contacts/${contact.id}`)}
            >
              <div className="list-item-header">
                <div>
                  <div className="list-item-title">{contact.name}</div>
                  {contact.title && (
                    <div className="list-item-subtitle">{contact.title}</div>
                  )}
                </div>
              </div>
              <div className="list-item-meta">
                {contact.companyId && (
                  <span>
                    <Building2 size={14} />
                    {getCompanyName(contact.companyId)}
                  </span>
                )}
                {contact.email && (
                  <span>
                    <Mail size={14} />
                    {contact.email}
                  </span>
                )}
                {contact.phone && (
                  <span>
                    <Phone size={14} />
                    {contact.phone}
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
        title="Add Contact"
        size="medium"
      >
        <form onSubmit={handleSubmit}>
          <FormField label="Name" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </FormField>

          <div className="form-row">
            <FormField label="Title">
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Sales Manager"
              />
            </FormField>

            <FormField label="Company">
              <Select
                value={formData.companyId}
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
            <Button type="submit">Add Contact</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
