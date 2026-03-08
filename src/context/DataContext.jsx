import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { storage, OPEN_STAGES, PENDING_STAGES } from '../services/storage';
import { generateId } from '../utils/helpers';
import { autoSeed, migrateStageNames } from '../data/seedData';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [accounts, setAccounts] = useState([]);
  const [leads, setLeads] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [deals, setDeals] = useState([]);
  const [activities, setActivities] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [settings, setSettings] = useState({ selectedMarket: 'all' });
  const [teamMembers, setTeamMembers] = useState([]);
  const [quotas, setQuotas] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load data from localStorage on mount (with auto-seed on first load)
  useEffect(() => {
    async function initializeData() {
      // Try to auto-seed if localStorage is empty (must run before migration)
      await autoSeed();

      // Run stage name migration (one-time, sets flag when complete)
      migrateStageNames();

      // Now load data from localStorage
      setAccounts(storage.getAccounts());
      setLeads(storage.getLeads());
      setCompanies(storage.getCompanies());
      setDeals(storage.getDeals());
      setActivities(storage.getActivities());
      setBudgets(storage.getBudgets());
      setSettings(storage.getSettings());
      setTeamMembers(storage.getTeamMembers());
      setQuotas(storage.getQuotas());
      setAuditLogs(storage.getAuditLogs());
      setContacts(storage.getContacts());
      setReminders(storage.getReminders());
      setLoading(false);
    }

    initializeData();
  }, []);

  // Persist data
  useEffect(() => {
    if (!loading) storage.setAccounts(accounts);
  }, [accounts, loading]);

  useEffect(() => {
    if (!loading) storage.setLeads(leads);
  }, [leads, loading]);

  useEffect(() => {
    if (!loading) storage.setCompanies(companies);
  }, [companies, loading]);

  useEffect(() => {
    if (!loading) storage.setDeals(deals);
  }, [deals, loading]);

  useEffect(() => {
    if (!loading) storage.setActivities(activities);
  }, [activities, loading]);

  useEffect(() => {
    if (!loading) storage.setBudgets(budgets);
  }, [budgets, loading]);

  useEffect(() => {
    if (!loading) storage.setSettings(settings);
  }, [settings, loading]);

  useEffect(() => {
    if (!loading) storage.setTeamMembers(teamMembers);
  }, [teamMembers, loading]);

  useEffect(() => {
    if (!loading) storage.setQuotas(quotas);
  }, [quotas, loading]);

  useEffect(() => {
    if (!loading) storage.setAuditLogs(auditLogs);
  }, [auditLogs, loading]);

  useEffect(() => {
    if (!loading) storage.setContacts(contacts);
  }, [contacts, loading]);

  useEffect(() => {
    if (!loading) storage.setReminders(reminders);
  }, [reminders, loading]);

  // Get unique markets from all data
  const allMarkets = useMemo(() => {
    const markets = new Set();
    accounts.forEach(a => a.market && markets.add(a.market));
    leads.forEach(l => l.market && markets.add(l.market));
    companies.forEach(c => c.market && markets.add(c.market));
    deals.forEach(d => d.market && markets.add(d.market));
    return Array.from(markets).sort();
  }, [accounts, leads, companies, deals]);

  // Filter by market
  const filterByMarket = useCallback((items) => {
    if (settings.selectedMarket === 'all') return items;
    return items.filter(item => item.market === settings.selectedMarket);
  }, [settings.selectedMarket]);

  // Account operations
  const addAccount = useCallback((account) => {
    const newAccount = {
      ...account,
      id: generateId(),
      createdAt: new Date().toISOString(),
      priority: account.priority || 'C',
      revenuePotential: account.revenuePotential || 3,
    };
    setAccounts(prev => [...prev, newAccount]);
    return newAccount;
  }, []);

  const updateAccount = useCallback((id, updates) => {
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a));
  }, []);

  const deleteAccount = useCallback((id) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
    setActivities(prev => prev.filter(a => a.accountId !== id));
  }, []);

  const getAccount = useCallback((id) => {
    return accounts.find(a => a.id === id);
  }, [accounts]);

  // Lead operations
  const addLead = useCallback((lead) => {
    const newLead = {
      ...lead,
      id: generateId(),
      createdAt: new Date().toISOString(),
      stage: lead.stage || 'New',
    };
    setLeads(prev => [...prev, newLead]);
    return newLead;
  }, []);

  const updateLead = useCallback((id, updates) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates, updatedAt: new Date().toISOString() } : l));
  }, []);

  const deleteLead = useCallback((id) => {
    setLeads(prev => prev.filter(l => l.id !== id));
    setActivities(prev => prev.filter(a => a.leadId !== id));
  }, []);

  const getLead = useCallback((id) => {
    return leads.find(l => l.id === id);
  }, [leads]);

  const convertLeadToAccount = useCallback((leadId) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return null;

    const newAccount = addAccount({
      name: lead.name,
      company: lead.company,
      title: lead.title,
      email: lead.email,
      phone: lead.phone,
      market: lead.market,
      industry: lead.industry,
      notes: `Converted from lead. Source: ${lead.source || 'Unknown'}. ${lead.notes || ''}`,
      priority: 'B',
      revenuePotential: 3,
    });

    updateLead(leadId, { stage: 'Converted', convertedAccountId: newAccount.id });
    return newAccount;
  }, [leads, addAccount, updateLead]);

  // Company operations
  const addCompany = useCallback((company) => {
    const newCompany = { ...company, id: generateId(), createdAt: new Date().toISOString() };
    setCompanies(prev => [...prev, newCompany]);
    return newCompany;
  }, []);

  const updateCompany = useCallback((id, updates) => {
    setCompanies(prev => prev.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c));
  }, []);

  const deleteCompany = useCallback((id) => {
    setCompanies(prev => prev.filter(c => c.id !== id));
    setAccounts(prev => prev.map(a => a.companyId === id ? { ...a, companyId: null } : a));
    setDeals(prev => prev.filter(d => d.companyId !== id));
  }, []);

  const getCompany = useCallback((id) => {
    return companies.find(c => c.id === id);
  }, [companies]);

  const getCompanyAccounts = useCallback((companyId) => {
    return accounts.filter(a => a.companyId === companyId);
  }, [accounts]);

  // Deal operations
  const addDeal = useCallback((deal) => {
    const newDeal = {
      ...deal,
      id: generateId(),
      createdAt: new Date().toISOString(),
      stage: deal.stage || '1 Initial Contact',
    };
    setDeals(prev => [...prev, newDeal]);
    return newDeal;
  }, []);

  const updateDeal = useCallback((id, updates) => {
    setDeals(prev => prev.map(d => d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d));
  }, []);

  const deleteDeal = useCallback((id) => {
    setDeals(prev => prev.filter(d => d.id !== id));
    setActivities(prev => prev.filter(a => a.dealId !== id));
  }, []);

  const getDeal = useCallback((id) => {
    return deals.find(d => d.id === id);
  }, [deals]);

  const getCompanyDeals = useCallback((companyId) => {
    return deals.filter(d => d.companyId === companyId);
  }, [deals]);

  const getAccountDeals = useCallback((accountId) => {
    return deals.filter(d => d.accountId === accountId);
  }, [deals]);

  // Activity operations
  const addActivity = useCallback((activity) => {
    const newActivity = { ...activity, id: generateId(), createdAt: new Date().toISOString() };
    setActivities(prev => [newActivity, ...prev]);
    return newActivity;
  }, []);

  const updateActivity = useCallback((id, updates) => {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  }, []);

  const deleteActivity = useCallback((id) => {
    setActivities(prev => prev.filter(a => a.id !== id));
  }, []);

  const getAccountActivities = useCallback((accountId) => {
    return activities.filter(a => a.accountId === accountId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [activities]);

  const getLeadActivities = useCallback((leadId) => {
    return activities.filter(a => a.leadId === leadId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [activities]);

  const getDealActivities = useCallback((dealId) => {
    return activities.filter(a => a.dealId === dealId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [activities]);

  const getRecentActivities = useCallback((limit = 10, market = null) => {
    let filtered = [...activities];
    if (market && market !== 'all') {
      filtered = filtered.filter(a => a.market === market);
    }
    return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit);
  }, [activities]);

  // Budget operations
  const addBudget = useCallback((budget) => {
    const newBudget = { ...budget, id: generateId(), createdAt: new Date().toISOString() };
    setBudgets(prev => [...prev, newBudget]);
    return newBudget;
  }, []);

  const updateBudget = useCallback((id, updates) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  }, []);

  const deleteBudget = useCallback((id) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  }, []);

  const getBudget = useCallback((id) => {
    return budgets.find(b => b.id === id);
  }, [budgets]);

  // Team Member operations
  const addTeamMember = useCallback((member) => {
    const newMember = {
      ...member,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setTeamMembers(prev => [...prev, newMember]);
    return newMember;
  }, []);

  const updateTeamMember = useCallback((id, updates) => {
    setTeamMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m));
  }, []);

  const deleteTeamMember = useCallback((id) => {
    setTeamMembers(prev => prev.filter(m => m.id !== id));
  }, []);

  const getTeamMember = useCallback((id) => {
    return teamMembers.find(m => m.id === id);
  }, [teamMembers]);

  // Quota operations
  const addQuota = useCallback((quota) => {
    const newQuota = {
      ...quota,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setQuotas(prev => [...prev, newQuota]);
    return newQuota;
  }, []);

  const updateQuota = useCallback((id, updates) => {
    setQuotas(prev => prev.map(q => q.id === id ? { ...q, ...updates, updatedAt: new Date().toISOString() } : q));
  }, []);

  const deleteQuota = useCallback((id) => {
    setQuotas(prev => prev.filter(q => q.id !== id));
  }, []);

  const getQuota = useCallback((id) => {
    return quotas.find(q => q.id === id);
  }, [quotas]);

  const getRepQuota = useCallback((repId, period) => {
    return quotas.find(q => q.repId === repId && q.period === period);
  }, [quotas]);

  const getQuotaProgress = useCallback((repId, period = 'monthly') => {
    const now = new Date();
    let periodKey, periodStart, periodEnd;

    if (period === 'monthly') {
      periodKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (period === 'quarterly') {
      const quarter = Math.floor(now.getMonth() / 3);
      periodKey = `${now.getFullYear()}-Q${quarter + 1}`;
      periodStart = new Date(now.getFullYear(), quarter * 3, 1);
      periodEnd = new Date(now.getFullYear(), (quarter + 1) * 3, 0);
    } else {
      periodKey = `${now.getFullYear()}`;
      periodStart = new Date(now.getFullYear(), 0, 1);
      periodEnd = new Date(now.getFullYear(), 11, 31);
    }

    const quota = quotas.find(q => q.repId === repId && q.period === periodKey);
    const rep = teamMembers.find(m => m.id === repId);

    const repDeals = deals.filter(d => {
      if (d.assignedRep !== repId && d.owner !== rep?.name) return false;
      if (d.stage !== 'Closed-Won') return false;
      const closedDate = new Date(d.closedAt || d.updatedAt);
      return closedDate >= periodStart && closedDate <= periodEnd;
    });

    const achieved = repDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);
    const target = quota?.amount || 0;

    return {
      repId,
      repName: rep?.name || 'Unknown',
      period: periodKey,
      target,
      achieved,
      percentage: target > 0 ? Math.round((achieved / target) * 100) : 0,
      remaining: Math.max(0, target - achieved),
    };
  }, [quotas, deals, teamMembers]);

  // Audit Log operations
  const addAuditLog = useCallback((log) => {
    const newLog = {
      ...log,
      id: generateId(),
      timestamp: new Date().toISOString(),
    };
    setAuditLogs(prev => {
      const updated = [newLog, ...prev];
      // Keep only last 1000 entries
      return updated.slice(0, 1000);
    });
    return newLog;
  }, []);

  const getEntityAuditLogs = useCallback((entityType, entityId) => {
    return auditLogs
      .filter(log => log.entityType === entityType && log.entityId === entityId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [auditLogs]);

  // Contact (buying committee) operations
  const addContact = useCallback((contact) => {
    const newContact = {
      ...contact,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setContacts(prev => [...prev, newContact]);
    return newContact;
  }, []);

  const updateContact = useCallback((id, updates) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c));
  }, []);

  const deleteContact = useCallback((id) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  }, []);

  const getAccountContacts = useCallback((accountId) => {
    return contacts.filter(c => c.accountId === accountId);
  }, [contacts]);

  const getCompanyContacts = useCallback((companyId) => {
    return contacts.filter(c => c.companyId === companyId);
  }, [contacts]);

  // Reminder operations
  const addReminder = useCallback((reminder) => {
    const newReminder = {
      ...reminder,
      id: generateId(),
      createdAt: new Date().toISOString(),
      completed: false,
    };
    setReminders(prev => [...prev, newReminder]);
    return newReminder;
  }, []);

  const updateReminder = useCallback((id, updates) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  }, []);

  const deleteReminder = useCallback((id) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  }, []);

  const completeReminder = useCallback((id) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: true, completedAt: new Date().toISOString() } : r));
  }, []);

  const getOverdueReminders = useCallback(() => {
    const now = new Date();
    return reminders.filter(r => {
      if (r.completed) return false;
      const dueDate = new Date(r.dueDate);
      return dueDate < now;
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [reminders]);

  const getDueTodayReminders = useCallback(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return reminders.filter(r => {
      if (r.completed) return false;
      const dueDate = new Date(r.dueDate);
      return dueDate >= today && dueDate < tomorrow;
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [reminders]);

  const getUpcomingReminders = useCallback((days = 7) => {
    const now = new Date();
    const future = new Date(now);
    future.setDate(future.getDate() + days);

    return reminders.filter(r => {
      if (r.completed) return false;
      const dueDate = new Date(r.dueDate);
      return dueDate >= now && dueDate <= future;
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [reminders]);

  // Import operations
  const importAccounts = useCallback((newAccounts) => {
    const accountsWithIds = newAccounts.map(a => ({
      ...a,
      id: generateId(),
      createdAt: new Date().toISOString(),
      priority: a.priority || 'C',
      revenuePotential: parseInt(a.revenue_potential) || parseInt(a.revenuePotential) || 3,
    }));
    setAccounts(prev => [...prev, ...accountsWithIds]);
    return accountsWithIds.length;
  }, []);

  const importLeads = useCallback((newLeads) => {
    const leadsWithIds = newLeads.map(l => ({
      ...l,
      id: generateId(),
      createdAt: new Date().toISOString(),
      stage: l.stage || 'New',
    }));
    setLeads(prev => [...prev, ...leadsWithIds]);
    return leadsWithIds.length;
  }, []);

  const importDeals = useCallback((newDeals) => {
    const dealsWithIds = newDeals.map(d => ({
      ...d,
      id: generateId(),
      createdAt: new Date().toISOString(),
      value: parseFloat(d.value) || 0,
    }));
    setDeals(prev => [...prev, ...dealsWithIds]);
    return dealsWithIds.length;
  }, []);

  // Pipeline metrics
  const getPipelineMetrics = useCallback((market = null) => {
    let filteredDeals = deals;
    if (market && market !== 'all') {
      filteredDeals = deals.filter(d => d.market === market);
    }

    const openDeals = filteredDeals.filter(d => OPEN_STAGES.includes(d.stage));
    const pendingDeals = filteredDeals.filter(d => PENDING_STAGES.includes(d.stage));
    const openPipelineValue = openDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);
    const pendingValue = pendingDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

    const byStage = {};
    filteredDeals.forEach(d => {
      if (!byStage[d.stage]) {
        byStage[d.stage] = { count: 0, value: 0 };
      }
      byStage[d.stage].count++;
      byStage[d.stage].value += parseFloat(d.value) || 0;
    });

    const wonDeals = filteredDeals.filter(d => d.stage === 'Closed-Won');
    const totalWonValue = wonDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

    // Calculate by rep
    const byRep = {};
    filteredDeals.forEach(d => {
      const rep = d.owner || 'Unassigned';
      if (!byRep[rep]) {
        byRep[rep] = { pipeline: 0, pending: 0, won: 0, deals: 0 };
      }
      byRep[rep].deals++;
      if (OPEN_STAGES.includes(d.stage)) {
        byRep[rep].pipeline += parseFloat(d.value) || 0;
      }
      if (PENDING_STAGES.includes(d.stage)) {
        byRep[rep].pending += parseFloat(d.value) || 0;
      }
      if (d.stage === 'Closed-Won') {
        byRep[rep].won += parseFloat(d.value) || 0;
      }
    });

    // Calculate by market
    const byMarket = {};
    deals.forEach(d => {
      const dealMarket = d.market || 'Unknown';
      if (!byMarket[dealMarket]) {
        byMarket[dealMarket] = { pipeline: 0, pending: 0, won: 0, deals: 0 };
      }
      byMarket[dealMarket].deals++;
      if (OPEN_STAGES.includes(d.stage)) {
        byMarket[dealMarket].pipeline += parseFloat(d.value) || 0;
      }
      if (PENDING_STAGES.includes(d.stage)) {
        byMarket[dealMarket].pending += parseFloat(d.value) || 0;
      }
      if (d.stage === 'Closed-Won') {
        byMarket[dealMarket].won += parseFloat(d.value) || 0;
      }
    });

    return {
      openPipelineValue,
      pendingValue,
      openDealsCount: openDeals.length,
      pendingDealsCount: pendingDeals.length,
      byStage,
      wonDealsCount: wonDeals.length,
      totalWonValue,
      byRep,
      byMarket,
    };
  }, [deals]);

  // Budget pacing
  const getBudgetPacing = useCallback((market = null, period = null) => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const currentQuarter = `${now.getFullYear()}-Q${Math.floor(now.getMonth() / 3) + 1}`;

    let filteredBudgets = budgets;
    if (market && market !== 'all') {
      filteredBudgets = budgets.filter(b => b.market === market);
    }
    if (period) {
      filteredBudgets = filteredBudgets.filter(b => b.period === period);
    }

    let filteredDeals = deals.filter(d => d.stage === 'Closed-Won');
    if (market && market !== 'all') {
      filteredDeals = filteredDeals.filter(d => d.market === market);
    }

    // Get current period budget
    const currentBudget = filteredBudgets.find(b => b.period === currentMonth) ||
                          filteredBudgets.find(b => b.period === currentQuarter);

    // Calculate actual revenue for current period
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const periodDeals = filteredDeals.filter(d => new Date(d.closedAt || d.updatedAt) >= periodStart);
    const actualRevenue = periodDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

    const budgetAmount = currentBudget?.amount || 0;
    const pacing = budgetAmount > 0 ? (actualRevenue / budgetAmount) * 100 : 0;

    // Days progress in month
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dayOfMonth = now.getDate();
    const expectedPacing = (dayOfMonth / daysInMonth) * 100;

    return {
      budgetAmount,
      actualRevenue,
      pacing,
      expectedPacing,
      variance: actualRevenue - (budgetAmount * (dayOfMonth / daysInMonth)),
      period: currentBudget?.period || currentMonth,
    };
  }, [budgets, deals]);

  // Sales analysis
  const getSalesAnalysis = useCallback((startDate, endDate, market = null) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    let filteredDeals = deals.filter(d => {
      const dealDate = new Date(d.closedAt || d.createdAt);
      return dealDate >= start && dealDate <= end;
    });

    if (market && market !== 'all') {
      filteredDeals = filteredDeals.filter(d => d.market === market);
    }

    // By rep
    const repAnalysis = {};
    filteredDeals.forEach(d => {
      const rep = d.owner || 'Unassigned';
      if (!repAnalysis[rep]) {
        repAnalysis[rep] = {
          totalDeals: 0,
          wonDeals: 0,
          lostDeals: 0,
          wonValue: 0,
          pipelineValue: 0,
          avgDealSize: 0,
        };
      }
      repAnalysis[rep].totalDeals++;
      if (d.stage === 'Closed-Won') {
        repAnalysis[rep].wonDeals++;
        repAnalysis[rep].wonValue += parseFloat(d.value) || 0;
      } else if (d.stage === 'Closed-Lost') {
        repAnalysis[rep].lostDeals++;
      } else {
        repAnalysis[rep].pipelineValue += parseFloat(d.value) || 0;
      }
    });

    // Calculate averages
    Object.keys(repAnalysis).forEach(rep => {
      const data = repAnalysis[rep];
      data.avgDealSize = data.wonDeals > 0 ? data.wonValue / data.wonDeals : 0;
      data.winRate = data.totalDeals > 0 ? (data.wonDeals / (data.wonDeals + data.lostDeals)) * 100 : 0;
    });

    // By product
    const productAnalysis = {};
    filteredDeals.filter(d => d.stage === 'Closed-Won').forEach(d => {
      const product = d.product || 'Other';
      if (!productAnalysis[product]) {
        productAnalysis[product] = { count: 0, value: 0 };
      }
      productAnalysis[product].count++;
      productAnalysis[product].value += parseFloat(d.value) || 0;
    });

    return {
      repAnalysis,
      productAnalysis,
      totalDeals: filteredDeals.length,
      totalWonValue: filteredDeals.filter(d => d.stage === 'Closed-Won').reduce((s, d) => s + (parseFloat(d.value) || 0), 0),
    };
  }, [deals]);

  const value = {
    // Data
    accounts,
    leads,
    companies,
    deals,
    activities,
    budgets,
    settings,
    teamMembers,
    quotas,
    auditLogs,
    contacts,
    reminders,
    loading,
    allMarkets,
    // Settings
    setSettings,
    filterByMarket,
    // Account operations
    addAccount,
    updateAccount,
    deleteAccount,
    getAccount,
    importAccounts,
    // Lead operations
    addLead,
    updateLead,
    deleteLead,
    getLead,
    importLeads,
    convertLeadToAccount,
    // Company operations
    addCompany,
    updateCompany,
    deleteCompany,
    getCompany,
    getCompanyAccounts,
    // Deal operations
    addDeal,
    updateDeal,
    deleteDeal,
    getDeal,
    getCompanyDeals,
    getAccountDeals,
    importDeals,
    // Activity operations
    addActivity,
    updateActivity,
    deleteActivity,
    getAccountActivities,
    getLeadActivities,
    getDealActivities,
    getRecentActivities,
    // Budget operations
    addBudget,
    updateBudget,
    deleteBudget,
    getBudget,
    // Team Member operations
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    getTeamMember,
    // Quota operations
    addQuota,
    updateQuota,
    deleteQuota,
    getQuota,
    getRepQuota,
    getQuotaProgress,
    // Audit log operations
    addAuditLog,
    getEntityAuditLogs,
    // Contact operations (buying committee)
    addContact,
    updateContact,
    deleteContact,
    getAccountContacts,
    getCompanyContacts,
    // Reminder operations
    addReminder,
    updateReminder,
    deleteReminder,
    completeReminder,
    getOverdueReminders,
    getDueTodayReminders,
    getUpcomingReminders,
    // Metrics
    getPipelineMetrics,
    getBudgetPacing,
    getSalesAnalysis,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
