/**
 * Seed Data Loader for TopLine CRM
 *
 * This module handles auto-populating the CRM with seed data on first load.
 * Place your crm-seed-data.json file in the public/ folder.
 *
 * Expected JSON structure:
 * {
 *   "topline-crm-deals": [...],      // Array of deal objects
 *   "topline-crm-companies": [...]   // Array of company objects
 * }
 */

// Storage keys for seed data (matches the JSON file keys)
const SEED_KEYS = {
  DEALS: 'topline-crm-deals',
  COMPANIES: 'topline-crm-companies',
};

// Storage keys (must match storage.js)
const STORAGE_KEYS = {
  ACCOUNTS: 'topline_crm_accounts',
  LEADS: 'topline_crm_leads',
  COMPANIES: 'topline_crm_companies',
  DEALS: 'topline_crm_deals',
  ACTIVITIES: 'topline_crm_activities',
  BUDGETS: 'topline_crm_budgets',
  SETTINGS: 'topline_crm_settings',
  TEAM_MEMBERS: 'topline_crm_team_members',
  QUOTAS: 'topline_crm_quotas',
  AUDIT_LOGS: 'topline_crm_audit_logs',
  CONTACTS: 'topline_crm_contacts',
  REMINDERS: 'topline_crm_reminders',
  SEEDED: 'topline_crm_seeded', // Flag to track if data has been seeded
  STAGES_MIGRATED: 'topline_crm_stages_migrated', // Flag to track stage migration
};

// Stage name mapping from old to new
const STAGE_MIGRATION_MAP = {
  'Prospect': '1 Initial Contact',
  'Qualified': '2 Consideration',
  'Proposal': '3 Proposal Presented',
  'Negotiation': '4 Contract Expected',
  'Pending': '4 Contract Expected',
  'Contracted': '4 Contract Expected',
  'Closed Won': 'Closed-Won',
  'Closed Lost': 'Closed-Lost',
  // Also handle variations
  'Initial Contact': '1 Initial Contact',
  'Consideration': '2 Consideration',
  'Proposal Presented': '3 Proposal Presented',
  'Contract Expected': '4 Contract Expected',
};

/**
 * Migrate deal stages from old names to new names
 * Runs once on app load, then sets a flag to prevent re-running
 */
export function migrateStageNames() {
  // Check if migration already ran
  if (localStorage.getItem(STORAGE_KEYS.STAGES_MIGRATED) === 'true') {
    return false;
  }

  console.log('TopLine CRM: Running stage name migration...');

  let migrated = false;

  // Migrate deals in the seed data key
  const dealsJson = localStorage.getItem(SEED_KEYS.DEALS);
  if (dealsJson) {
    try {
      const deals = JSON.parse(dealsJson);
      if (Array.isArray(deals)) {
        let changed = false;
        const updatedDeals = deals.map(deal => {
          if (deal.stage && STAGE_MIGRATION_MAP[deal.stage]) {
            changed = true;
            return { ...deal, stage: STAGE_MIGRATION_MAP[deal.stage] };
          }
          return deal;
        });

        if (changed) {
          localStorage.setItem(SEED_KEYS.DEALS, JSON.stringify(updatedDeals));
          console.log(`TopLine CRM: Migrated stage names for ${updatedDeals.length} deals`);
          migrated = true;
        }
      }
    } catch (e) {
      console.error('TopLine CRM: Error migrating deals:', e);
    }
  }

  // Mark migration as complete
  localStorage.setItem(STORAGE_KEYS.STAGES_MIGRATED, 'true');
  console.log('TopLine CRM: Stage migration complete');

  return migrated;
}

/**
 * Transform HubSpot deal to TopLine CRM deal format
 */
function transformDeal(hubspotDeal, index) {
  return {
    id: hubspotDeal.id || `deal_${Date.now()}_${index}`,
    // Map common HubSpot deal properties
    value: parseFloat(hubspotDeal.amount || hubspotDeal.value || hubspotDeal.dealAmount || 0),
    stage: mapDealStage(hubspotDeal.dealstage || hubspotDeal.stage || '1 Initial Contact'),
    product: hubspotDeal.product || hubspotDeal.dealname || hubspotDeal.deal_name || '',
    owner: hubspotDeal.hubspot_owner_id || hubspotDeal.owner || hubspotDeal.deal_owner || '',
    market: hubspotDeal.market || hubspotDeal.region || '',
    companyId: hubspotDeal.companyId || hubspotDeal.company_id || hubspotDeal.associated_company || '',
    accountId: hubspotDeal.accountId || hubspotDeal.account_id || '',
    closeDate: hubspotDeal.closedate || hubspotDeal.close_date || hubspotDeal.closeDate || '',
    flightStartDate: hubspotDeal.flight_start_date || hubspotDeal.flightStartDate || hubspotDeal.start_date || '',
    flightEndDate: hubspotDeal.flight_end_date || hubspotDeal.flightEndDate || hubspotDeal.end_date || '',
    notes: hubspotDeal.description || hubspotDeal.notes || '',
    createdAt: hubspotDeal.createdate || hubspotDeal.createdAt || hubspotDeal.created_at || new Date().toISOString(),
    updatedAt: hubspotDeal.hs_lastmodifieddate || hubspotDeal.updatedAt || hubspotDeal.updated_at || new Date().toISOString(),
    // Preserve any additional properties
    ...extractCustomProperties(hubspotDeal),
  };
}

/**
 * Transform HubSpot company to TopLine CRM company format
 */
function transformCompany(hubspotCompany, index) {
  return {
    id: hubspotCompany.id || `company_${Date.now()}_${index}`,
    name: hubspotCompany.name || hubspotCompany.company_name || hubspotCompany.companyName || 'Unknown Company',
    domain: hubspotCompany.domain || hubspotCompany.website || '',
    industry: hubspotCompany.industry || '',
    market: hubspotCompany.market || hubspotCompany.region || hubspotCompany.city || '',
    phone: hubspotCompany.phone || '',
    address: hubspotCompany.address || '',
    city: hubspotCompany.city || '',
    state: hubspotCompany.state || '',
    zip: hubspotCompany.zip || hubspotCompany.postal_code || '',
    annualRevenue: parseFloat(hubspotCompany.annualrevenue || hubspotCompany.annual_revenue || 0),
    employeeCount: parseInt(hubspotCompany.numberofemployees || hubspotCompany.employee_count || 0),
    notes: hubspotCompany.description || hubspotCompany.notes || '',
    createdAt: hubspotCompany.createdate || hubspotCompany.createdAt || hubspotCompany.created_at || new Date().toISOString(),
    updatedAt: hubspotCompany.hs_lastmodifieddate || hubspotCompany.updatedAt || hubspotCompany.updated_at || new Date().toISOString(),
    // Preserve any additional properties
    ...extractCustomProperties(hubspotCompany),
  };
}

/**
 * Map HubSpot deal stage - passes through directly since we use HubSpot stage names
 * Stages: 1 Initial Contact, 2 Consideration, 3 Proposal Presented, 4 Contract Expected, Closed-Won, Closed-Lost
 */
function mapDealStage(stage) {
  // Pass through stage name directly - no transformation needed
  // Our app uses the same stage names as HubSpot
  return stage || '1 Initial Contact';
}

/**
 * Extract custom properties not in standard mapping
 */
function extractCustomProperties(obj) {
  const standardKeys = [
    'id', 'name', 'amount', 'value', 'dealAmount', 'dealstage', 'stage',
    'product', 'dealname', 'deal_name', 'owner', 'deal_owner', 'hubspot_owner_id',
    'market', 'region', 'companyId', 'company_id', 'associated_company',
    'accountId', 'account_id', 'closedate', 'close_date', 'closeDate',
    'flight_start_date', 'flightStartDate', 'start_date',
    'flight_end_date', 'flightEndDate', 'end_date',
    'description', 'notes', 'createdate', 'createdAt', 'created_at',
    'hs_lastmodifieddate', 'updatedAt', 'updated_at',
    'company_name', 'companyName', 'domain', 'website', 'industry',
    'phone', 'address', 'city', 'state', 'zip', 'postal_code',
    'annualrevenue', 'annual_revenue', 'numberofemployees', 'employee_count',
  ];

  const custom = {};
  Object.keys(obj).forEach(key => {
    if (!standardKeys.includes(key) && obj[key] !== null && obj[key] !== undefined) {
      custom[key] = obj[key];
    }
  });
  return custom;
}

/**
 * Check if the CRM has been seeded
 */
export function isSeeded() {
  return localStorage.getItem(STORAGE_KEYS.SEEDED) === 'true';
}

/**
 * Check if localStorage already has seed data
 */
export function isLocalStorageEmpty() {
  // Check the seed data keys (topline-crm-deals)
  const seedDeals = localStorage.getItem(SEED_KEYS.DEALS);
  if (seedDeals && seedDeals !== '[]' && seedDeals !== 'null') {
    try {
      const parsed = JSON.parse(seedDeals);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return false; // Has data
      }
    } catch (e) {}
  }
  return true; // Empty
}

/**
 * Check if a deal record is already in clean TopLine format
 * (has clean field names like 'stage', 'amount' rather than HubSpot names like 'dealstage')
 */
function isCleanDealFormat(deal) {
  // Clean format has these fields directly (not HubSpot field names)
  const cleanIndicators = ['stage', 'amount', 'closeDate', 'product', 'company', 'assignedRep'];
  const hubspotIndicators = ['dealstage', 'dealname', 'dealAmount', 'hubspot_owner_id', 'closedate'];

  const hasCleanFields = cleanIndicators.some(field => deal[field] !== undefined);
  const hasHubspotFields = hubspotIndicators.some(field => deal[field] !== undefined);

  // If it has clean fields and no HubSpot-specific fields, it's already clean
  return hasCleanFields && !hasHubspotFields;
}

/**
 * Check if a company record is already in clean TopLine format
 */
function isCleanCompanyFormat(company) {
  // If it has 'name' directly (not 'company_name' or 'companyName'), likely clean
  const hasName = company.name !== undefined;
  const hasHubspotFields = company.company_name !== undefined ||
                           company.companyName !== undefined ||
                           company.annualrevenue !== undefined ||
                           company.numberofemployees !== undefined;

  return hasName && !hasHubspotFields;
}

/**
 * Seed the CRM with data from JSON
 * @param {Object} seedData - Object with keys 'topline-crm-deals' and 'topline-crm-companies'
 * @param {boolean} force - Force seeding even if data exists
 */
export function seedDatabase(seedData, force = false) {
  if (!force && !isLocalStorageEmpty()) {
    console.log('TopLine CRM: Data already exists in localStorage, skipping seed.');
    return false;
  }

  try {
    // Read from the exact JSON keys
    const deals = seedData[SEED_KEYS.DEALS] || seedData.deals || [];
    const companies = seedData[SEED_KEYS.COMPANIES] || seedData.companies || [];

    console.log(`TopLine CRM: Found ${deals.length} deals, ${companies.length} companies in seed file`);

    // Store directly to localStorage using the same key names
    localStorage.setItem(SEED_KEYS.DEALS, JSON.stringify(deals));
    console.log(`TopLine CRM: Stored ${deals.length} deals to '${SEED_KEYS.DEALS}'`);

    localStorage.setItem(SEED_KEYS.COMPANIES, JSON.stringify(companies));
    console.log(`TopLine CRM: Stored ${companies.length} companies to '${SEED_KEYS.COMPANIES}'`);

    // Reset migration flag so it re-runs on fresh data (handles returning visitors with stale flags)
    localStorage.removeItem(STORAGE_KEYS.STAGES_MIGRATED);

    console.log('TopLine CRM: Seed complete! Refresh the page to see the data.');
    return true;
  } catch (error) {
    console.error('TopLine CRM: Error seeding database:', error);
    return false;
  }
}

/**
 * Clear all seeded data and reset
 */
export function clearSeedData() {
  // Clear seed data keys
  Object.values(SEED_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
  // Clear other storage keys
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
  console.log('TopLine CRM: All data cleared');
}

/**
 * Fetch seed data from known paths
 * Returns the seed data object or null if not found
 */
export async function fetchSeedData() {
  const paths = [
    '/topline-crm/crm-seed-data.json',
    '/crm-seed-data.json',
    './crm-seed-data.json',
  ];

  for (const path of paths) {
    try {
      const response = await fetch(path, { cache: 'no-store' });
      if (response.ok) {
        const seedData = await response.json();
        console.log(`TopLine CRM: Found seed data at ${path}`);
        return seedData;
      }
    } catch (e) {
      // Try next path
    }
  }

  return null;
}

/**
 * Load seed data manually (for Settings button)
 * Forces reload regardless of current state
 */
export async function loadSeedData() {
  const seedData = await fetchSeedData();
  if (!seedData) {
    console.log('TopLine CRM: No seed data file found. Place crm-seed-data.json in public/ folder.');
    return { success: false, error: 'No seed data file found' };
  }

  const result = seedDatabase(seedData, true); // force = true
  return {
    success: result,
    deals: seedData.deals?.length || 0,
    companies: seedData.companies?.length || 0,
  };
}

/**
 * Auto-seed from JSON file on app initialization
 * Loads if localStorage deals/companies are empty
 */
export async function autoSeed() {
  // Check if localStorage is actually empty (no deals AND no companies)
  if (!isLocalStorageEmpty()) {
    console.log('TopLine CRM: Data exists, skipping auto-seed');
    return false;
  }

  console.log('TopLine CRM: localStorage is empty, checking for seed data...');

  const seedData = await fetchSeedData();
  if (!seedData) {
    console.log('TopLine CRM: No seed data file found. Place crm-seed-data.json in public/ folder.');
    return false;
  }

  return seedDatabase(seedData, true);
}

// Export for browser console usage
if (typeof window !== 'undefined') {
  window.TopLineCRM = {
    seedDatabase,
    clearSeedData,
    loadSeedData,
    fetchSeedData,
    migrateStageNames,
    isSeeded,
    isLocalStorageEmpty,
    STORAGE_KEYS,
  };
}

export default {
  seedDatabase,
  clearSeedData,
  autoSeed,
  loadSeedData,
  fetchSeedData,
  migrateStageNames,
  isSeeded,
  isLocalStorageEmpty,
  STORAGE_KEYS,
};
