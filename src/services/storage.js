// localStorage service for CRM data persistence
const STORAGE_KEYS = {
  ACCOUNTS: 'topline_crm_accounts',
  LEADS: 'topline_crm_leads',
  COMPANIES: 'topline-crm-companies',  // Matches seed data JSON key
  DEALS: 'topline-crm-deals',          // Matches seed data JSON key
  ACTIVITIES: 'topline_crm_activities',
  BUDGETS: 'topline_crm_budgets',
  SETTINGS: 'topline_crm_settings',
  TEAM_MEMBERS: 'topline_crm_team_members',
  QUOTAS: 'topline_crm_quotas',
  AUDIT_LOGS: 'topline_crm_audit_logs',
  CONTACTS: 'topline_crm_contacts',
  REMINDERS: 'topline_crm_reminders',
};

export const storage = {
  get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      return [];
    }
  },

  set(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Error writing ${key} to localStorage:`, error);
      return false;
    }
  },

  // Accounts (formerly Contacts)
  getAccounts() {
    return this.get(STORAGE_KEYS.ACCOUNTS);
  },
  setAccounts(accounts) {
    return this.set(STORAGE_KEYS.ACCOUNTS, accounts);
  },

  // Leads
  getLeads() {
    return this.get(STORAGE_KEYS.LEADS);
  },
  setLeads(leads) {
    return this.set(STORAGE_KEYS.LEADS, leads);
  },

  // Companies
  getCompanies() {
    return this.get(STORAGE_KEYS.COMPANIES);
  },
  setCompanies(companies) {
    return this.set(STORAGE_KEYS.COMPANIES, companies);
  },

  // Deals
  getDeals() {
    const deals = this.get(STORAGE_KEYS.DEALS);
    // Normalize 'amount' field to 'value' (HubSpot uses 'amount', app uses 'value')
    return deals.map(deal => ({
      ...deal,
      value: deal.value ?? deal.amount ?? 0,
    }));
  },
  setDeals(deals) {
    return this.set(STORAGE_KEYS.DEALS, deals);
  },

  // Activities
  getActivities() {
    return this.get(STORAGE_KEYS.ACTIVITIES);
  },
  setActivities(activities) {
    return this.set(STORAGE_KEYS.ACTIVITIES, activities);
  },

  // Budgets
  getBudgets() {
    return this.get(STORAGE_KEYS.BUDGETS);
  },
  setBudgets(budgets) {
    return this.set(STORAGE_KEYS.BUDGETS, budgets);
  },

  // Settings
  getSettings() {
    const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return settings ? JSON.parse(settings) : { selectedMarket: 'all' };
  },
  setSettings(settings) {
    return this.set(STORAGE_KEYS.SETTINGS, settings);
  },

  // Team Members
  getTeamMembers() {
    return this.get(STORAGE_KEYS.TEAM_MEMBERS);
  },
  setTeamMembers(members) {
    return this.set(STORAGE_KEYS.TEAM_MEMBERS, members);
  },

  // Quotas
  getQuotas() {
    return this.get(STORAGE_KEYS.QUOTAS);
  },
  setQuotas(quotas) {
    return this.set(STORAGE_KEYS.QUOTAS, quotas);
  },

  // Audit Logs
  getAuditLogs() {
    return this.get(STORAGE_KEYS.AUDIT_LOGS);
  },
  setAuditLogs(logs) {
    return this.set(STORAGE_KEYS.AUDIT_LOGS, logs);
  },
  addAuditLog(log) {
    const logs = this.getAuditLogs();
    logs.unshift({ ...log, id: Date.now(), timestamp: new Date().toISOString() });
    // Keep only last 1000 entries
    if (logs.length > 1000) logs.pop();
    return this.setAuditLogs(logs);
  },

  // Contacts (buying committee)
  getContacts() {
    return this.get(STORAGE_KEYS.CONTACTS);
  },
  setContacts(contacts) {
    return this.set(STORAGE_KEYS.CONTACTS, contacts);
  },

  // Reminders
  getReminders() {
    return this.get(STORAGE_KEYS.REMINDERS);
  },
  setReminders(reminders) {
    return this.set(STORAGE_KEYS.REMINDERS, reminders);
  },

  // Export all data
  exportAll() {
    return {
      accounts: this.getAccounts(),
      leads: this.getLeads(),
      companies: this.getCompanies(),
      deals: this.getDeals(),
      activities: this.getActivities(),
      budgets: this.getBudgets(),
      teamMembers: this.getTeamMembers(),
      quotas: this.getQuotas(),
      contacts: this.getContacts(),
      reminders: this.getReminders(),
      exportedAt: new Date().toISOString(),
    };
  },

  // Import all data
  importAll(data) {
    if (data.accounts) this.setAccounts(data.accounts);
    if (data.leads) this.setLeads(data.leads);
    if (data.companies) this.setCompanies(data.companies);
    if (data.deals) this.setDeals(data.deals);
    if (data.activities) this.setActivities(data.activities);
    if (data.budgets) this.setBudgets(data.budgets);
    if (data.teamMembers) this.setTeamMembers(data.teamMembers);
    if (data.quotas) this.setQuotas(data.quotas);
    if (data.contacts) this.setContacts(data.contacts);
    if (data.reminders) this.setReminders(data.reminders);
  },

  // Clear all data
  clearAll() {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  },
};

// Deal stages matching HubSpot pipeline
export const DEAL_STAGES = [
  '1 Initial Contact',
  '2 Consideration',
  '3 Proposal Presented',
  '4 Contract Expected',
  'Closed-Won',
  'Closed-Lost',
];

// Pending stages (for pending deals view - deals close to closing)
export const PENDING_STAGES = ['4 Contract Expected'];

// Open stages (active pipeline)
export const OPEN_STAGES = ['1 Initial Contact', '2 Consideration', '3 Proposal Presented', '4 Contract Expected'];

// Lead stages
export const LEAD_STAGES = [
  'New',
  'Contacted',
  'Qualified',
  'Converted',
  'Disqualified',
];

// Lead sources
export const LEAD_SOURCES = [
  'Website',
  'Referral',
  'Cold Call',
  'Trade Show',
  'Social Media',
  'Email Campaign',
  'Radio Promo',
  'Inbound Call',
  'Partner',
  'Other',
];

// Products (Futuri suite)
export const PRODUCTS = [
  'TopLine',
  'SpotOn',
  'TopicPulse',
  'POST',
  'Futuri Streaming',
  'Custom Package',
];

// Industries
export const INDUSTRIES = [
  'Automotive',
  'Healthcare',
  'Retail',
  'Financial Services',
  'Legal',
  'Restaurant/Food',
  'Real Estate',
  'Home Services',
  'Education',
  'Entertainment',
  'Technology',
  'Manufacturing',
  'Insurance',
  'Travel/Hospitality',
  'Non-Profit',
  'Government',
  'Other',
];

// Activity types
export const ACTIVITY_TYPES = [
  'Call',
  'Email',
  'Meeting',
  'Note',
  'Demo',
  'Follow-up',
  'Proposal Sent',
  'Contract Sent',
];

// Priority levels for accounts
export const PRIORITY_LEVELS = [
  { value: 'A', label: 'A - Top Priority', color: 'red' },
  { value: 'B', label: 'B - High Priority', color: 'yellow' },
  { value: 'C', label: 'C - Medium Priority', color: 'blue' },
  { value: 'D', label: 'D - Low Priority', color: 'gray' },
];

// Revenue potential scores
export const REVENUE_POTENTIAL = [
  { value: 5, label: '$$$$$  - $50K+/year', min: 50000 },
  { value: 4, label: '$$$$   - $25K-50K/year', min: 25000 },
  { value: 3, label: '$$$    - $10K-25K/year', min: 10000 },
  { value: 2, label: '$$     - $5K-10K/year', min: 5000 },
  { value: 1, label: '$      - Under $5K/year', min: 0 },
];

// Common markets (can be extended)
export const MARKETS = [
  'New York',
  'Los Angeles',
  'Chicago',
  'Houston',
  'Phoenix',
  'Philadelphia',
  'San Antonio',
  'San Diego',
  'Dallas',
  'Austin',
  'San Jose',
  'Jacksonville',
  'Fort Worth',
  'Columbus',
  'Charlotte',
  'Indianapolis',
  'Seattle',
  'Denver',
  'Boston',
  'Nashville',
  'Detroit',
  'Portland',
  'Las Vegas',
  'Memphis',
  'Louisville',
  'Baltimore',
  'Milwaukee',
  'Albuquerque',
  'Tucson',
  'Fresno',
  'Sacramento',
  'Kansas City',
  'Atlanta',
  'Miami',
  'Tampa',
  'Orlando',
  'Minneapolis',
  'Cleveland',
  'Pittsburgh',
  'St. Louis',
  'Cincinnati',
  'Other',
];

// Team member roles
export const TEAM_ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'rep', label: 'Sales Rep' },
];

// Contact roles (buying committee)
export const CONTACT_ROLES = [
  { value: 'decision_maker', label: 'Decision Maker' },
  { value: 'influencer', label: 'Influencer' },
  { value: 'champion', label: 'Champion' },
  { value: 'billing', label: 'Billing Contact' },
  { value: 'technical', label: 'Technical Contact' },
  { value: 'end_user', label: 'End User' },
];

// Account status badges
export const ACCOUNT_STATUSES = [
  { value: 'key_account', label: 'Key Account', color: 'green' },
  { value: 'target', label: 'Target', color: 'yellow' },
  { value: 'prospect', label: 'Prospect', color: 'blue' },
  { value: 'inactive', label: 'Inactive', color: 'gray' },
  { value: 'at_risk', label: 'At Risk', color: 'red' },
];

// Quota periods
export const QUOTA_PERIODS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];

// Audit log action types
export const AUDIT_ACTIONS = [
  'created',
  'updated',
  'deleted',
  'stage_changed',
  'assigned',
  'note_added',
];
