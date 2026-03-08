import { useState, useRef } from 'react';
import { Upload, Download, FileText, Users, UserPlus, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Card, CardBody, CardHeader } from '../components/Card';
import Button from '../components/Button';
import { parseCSV, toCSV, downloadCSV } from '../utils/helpers';

const ACCOUNT_COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'title', label: 'Title' },
  { key: 'company', label: 'Company' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'market', label: 'Market' },
  { key: 'industry', label: 'Industry' },
  { key: 'priority', label: 'Priority' },
  { key: 'revenuePotential', label: 'Revenue Potential' },
  { key: 'notes', label: 'Notes' },
];

const LEAD_COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'company', label: 'Company' },
  { key: 'title', label: 'Title' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'market', label: 'Market' },
  { key: 'source', label: 'Source' },
  { key: 'stage', label: 'Stage' },
  { key: 'notes', label: 'Notes' },
];

const DEAL_COLUMNS = [
  { key: 'accountName', label: 'Account' },
  { key: 'companyName', label: 'Company' },
  { key: 'value', label: 'Value' },
  { key: 'stage', label: 'Stage' },
  { key: 'product', label: 'Product' },
  { key: 'market', label: 'Market' },
  { key: 'flightStartDate', label: 'Flight Start' },
  { key: 'flightEndDate', label: 'Flight End' },
  { key: 'closeDate', label: 'Close Date' },
  { key: 'owner', label: 'Owner' },
];

export default function ImportExport() {
  const {
    accounts,
    leads,
    deals,
    companies,
    importAccounts,
    importLeads,
    importDeals
  } = useData();
  const [dragOver, setDragOver] = useState(null);
  const [message, setMessage] = useState(null);
  const accountFileRef = useRef(null);
  const leadFileRef = useRef(null);
  const dealFileRef = useRef(null);

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleAccountImport = async (file) => {
    try {
      const text = await file.text();
      const data = parseCSV(text);
      const count = importAccounts(data);
      showMessage(`Successfully imported ${count} accounts.`);
    } catch (error) {
      showMessage('Failed to import accounts. Please check the file format.', 'error');
    }
  };

  const handleLeadImport = async (file) => {
    try {
      const text = await file.text();
      const data = parseCSV(text);
      const count = importLeads(data);
      showMessage(`Successfully imported ${count} leads.`);
    } catch (error) {
      showMessage('Failed to import leads. Please check the file format.', 'error');
    }
  };

  const handleDealImport = async (file) => {
    try {
      const text = await file.text();
      const data = parseCSV(text);

      // Try to match company and account names to IDs
      const dealsWithIds = data.map(row => {
        const companyName = row.company || row.company_name;
        const accountName = row.account || row.account_name;
        const company = companies.find(c =>
          c.name.toLowerCase() === companyName?.toLowerCase()
        );
        const account = accounts.find(a =>
          a.name.toLowerCase() === accountName?.toLowerCase()
        );
        return {
          ...row,
          companyId: company?.id || '',
          accountId: account?.id || '',
          value: parseFloat(row.value) || 0,
        };
      });

      const count = importDeals(dealsWithIds);
      showMessage(`Successfully imported ${count} deals.`);
    } catch (error) {
      showMessage('Failed to import deals. Please check the file format.', 'error');
    }
  };

  const handleExportAccounts = () => {
    const csv = toCSV(accounts, ACCOUNT_COLUMNS);
    downloadCSV(csv, `topline-accounts-${new Date().toISOString().split('T')[0]}.csv`);
    showMessage('Accounts exported successfully.');
  };

  const handleExportLeads = () => {
    const csv = toCSV(leads, LEAD_COLUMNS);
    downloadCSV(csv, `topline-leads-${new Date().toISOString().split('T')[0]}.csv`);
    showMessage('Leads exported successfully.');
  };

  const handleExportDeals = () => {
    const dealsWithNames = deals.map(deal => {
      const company = companies.find(c => c.id === deal.companyId);
      const account = accounts.find(a => a.id === deal.accountId);
      return {
        ...deal,
        companyName: company?.name || '',
        accountName: account?.name || '',
      };
    });
    const csv = toCSV(dealsWithNames, DEAL_COLUMNS);
    downloadCSV(csv, `topline-deals-${new Date().toISOString().split('T')[0]}.csv`);
    showMessage('Deals exported successfully.');
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    setDragOver(null);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      if (type === 'accounts') {
        handleAccountImport(file);
      } else if (type === 'leads') {
        handleLeadImport(file);
      } else {
        handleDealImport(file);
      }
    } else {
      showMessage('Please upload a CSV file.', 'error');
    }
  };

  const handleFileSelect = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      if (type === 'accounts') {
        handleAccountImport(file);
      } else if (type === 'leads') {
        handleLeadImport(file);
      } else {
        handleDealImport(file);
      }
    }
    e.target.value = '';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Import / Export</h1>
      </div>

      {message && (
        <div
          className={`card mb-4`}
          style={{
            padding: '12px 16px',
            background: message.type === 'error' ? '#FEE2E2' : '#D1FAE5',
            borderColor: message.type === 'error' ? '#EF4444' : '#10B981',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {message.type === 'error' ? (
            <AlertCircle size={20} style={{ color: '#B91C1C' }} />
          ) : (
            <CheckCircle size={20} style={{ color: '#047857' }} />
          )}
          <span style={{ color: message.type === 'error' ? '#B91C1C' : '#047857' }}>
            {message.text}
          </span>
        </div>
      )}

      <div className="import-export-grid">
        {/* Accounts Section */}
        <Card>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Users size={20} />
              <h3>Accounts</h3>
            </div>
            <span className="text-muted">{accounts.length} records</span>
          </CardHeader>
          <CardBody>
            <div
              className={`file-drop-zone ${dragOver === 'accounts' ? 'dragover' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver('accounts'); }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => handleDrop(e, 'accounts')}
              onClick={() => accountFileRef.current?.click()}
            >
              <Upload size={32} className="file-drop-icon" />
              <p className="file-drop-text">Drop CSV file here or click to upload</p>
              <p className="file-drop-hint">Required: name, email | Optional: company, market, priority</p>
            </div>
            <input
              ref={accountFileRef}
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={(e) => handleFileSelect(e, 'accounts')}
            />
            <div className="mt-4">
              <Button
                variant="secondary"
                icon={Download}
                onClick={handleExportAccounts}
                disabled={accounts.length === 0}
                style={{ width: '100%' }}
              >
                Export Accounts to CSV
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Leads Section */}
        <Card>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <UserPlus size={20} />
              <h3>Leads</h3>
            </div>
            <span className="text-muted">{leads.length} records</span>
          </CardHeader>
          <CardBody>
            <div
              className={`file-drop-zone ${dragOver === 'leads' ? 'dragover' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver('leads'); }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => handleDrop(e, 'leads')}
              onClick={() => leadFileRef.current?.click()}
            >
              <Upload size={32} className="file-drop-icon" />
              <p className="file-drop-text">Drop CSV file here or click to upload</p>
              <p className="file-drop-hint">Required: name | Optional: company, source, market</p>
            </div>
            <input
              ref={leadFileRef}
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={(e) => handleFileSelect(e, 'leads')}
            />
            <div className="mt-4">
              <Button
                variant="secondary"
                icon={Download}
                onClick={handleExportLeads}
                disabled={leads.length === 0}
                style={{ width: '100%' }}
              >
                Export Leads to CSV
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Deals Section */}
        <Card>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <DollarSign size={20} />
              <h3>Deals</h3>
            </div>
            <span className="text-muted">{deals.length} records</span>
          </CardHeader>
          <CardBody>
            <div
              className={`file-drop-zone ${dragOver === 'deals' ? 'dragover' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver('deals'); }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => handleDrop(e, 'deals')}
              onClick={() => dealFileRef.current?.click()}
            >
              <Upload size={32} className="file-drop-icon" />
              <p className="file-drop-text">Drop CSV file here or click to upload</p>
              <p className="file-drop-hint">Required: value, stage | Optional: account, company, product</p>
            </div>
            <input
              ref={dealFileRef}
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={(e) => handleFileSelect(e, 'deals')}
            />
            <div className="mt-4">
              <Button
                variant="secondary"
                icon={Download}
                onClick={handleExportDeals}
                disabled={deals.length === 0}
                style={{ width: '100%' }}
              >
                Export Deals to CSV
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* CSV Format Help */}
      <Card className="mt-6">
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FileText size={20} />
            <h3>CSV Format Guide</h3>
          </div>
        </CardHeader>
        <CardBody>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            <div>
              <h4 style={{ marginBottom: 12, fontWeight: 600 }}>Accounts CSV</h4>
              <p className="text-muted mb-2">Your CSV should include these columns:</p>
              <code style={{
                display: 'block',
                background: 'var(--gray-100)',
                padding: 12,
                borderRadius: 8,
                fontSize: 12,
                wordBreak: 'break-all',
              }}>
                name,title,company,email,phone,market,priority,revenuePotential
              </code>
              <p className="text-muted mt-2 text-small">
                Priority: A, B, C, or D | Revenue: 1-5
              </p>
            </div>
            <div>
              <h4 style={{ marginBottom: 12, fontWeight: 600 }}>Leads CSV</h4>
              <p className="text-muted mb-2">Your CSV should include these columns:</p>
              <code style={{
                display: 'block',
                background: 'var(--gray-100)',
                padding: 12,
                borderRadius: 8,
                fontSize: 12,
                wordBreak: 'break-all',
              }}>
                name,company,title,email,phone,market,source,stage
              </code>
              <p className="text-muted mt-2 text-small">
                Stages: New, Contacted, Qualified, Converted, Disqualified
              </p>
            </div>
            <div>
              <h4 style={{ marginBottom: 12, fontWeight: 600 }}>Deals CSV</h4>
              <p className="text-muted mb-2">Your CSV should include these columns:</p>
              <code style={{
                display: 'block',
                background: 'var(--gray-100)',
                padding: 12,
                borderRadius: 8,
                fontSize: 12,
                wordBreak: 'break-all',
              }}>
                account,company,value,stage,product,market,flightStartDate,flightEndDate,owner
              </code>
              <p className="text-muted mt-2 text-small">
                Stages: 1 Initial Contact, 2 Consideration, 3 Proposal Presented, 4 Contract Expected, Closed-Won, Closed-Lost
              </p>
            </div>
          </div>
          <p className="text-muted mt-4 text-small">
            <strong>Note:</strong> Account and company names should match existing records for proper linking.
            Dates should be in YYYY-MM-DD format.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
