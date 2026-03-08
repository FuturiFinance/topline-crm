import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Building2,
  DollarSign,
  Clock,
  Activity,
  BarChart3,
  Upload,
  Menu,
  X,
  MapPin,
  Search,
  Plus,
  ChevronDown,
  Settings,
  Bell,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useData } from '../context/DataContext';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/accounts', icon: Users, label: 'Accounts' },
  { to: '/leads', icon: UserPlus, label: 'Leads' },
  { to: '/companies', icon: Building2, label: 'Companies' },
  { to: '/deals', icon: DollarSign, label: 'Deals' },
  { to: '/pending', icon: Clock, label: 'Pending Orders' },
  { to: '/activities', icon: Activity, label: 'Activity Log' },
  { to: '/analysis', icon: BarChart3, label: 'Sales Analysis' },
  { to: '/import-export', icon: Upload, label: 'Import/Export' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const quickCreateItems = [
  { type: 'account', label: 'New Account', icon: Users, path: '/accounts/new' },
  { type: 'lead', label: 'New Lead', icon: UserPlus, path: '/leads/new' },
  { type: 'company', label: 'New Company', icon: Building2, path: '/companies/new' },
  { type: 'deal', label: 'New Deal', icon: DollarSign, path: '/deals/new' },
  { type: 'activity', label: 'Log Activity', icon: Activity, path: '/activities/new' },
];

export default function Layout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const quickCreateRef = useRef(null);
  const searchRef = useRef(null);
  const { settings, setSettings, allMarkets, accounts, leads, companies, deals, getOverdueReminders } = useData();

  const overdueCount = getOverdueReminders?.()?.length || 0;

  const handleMarketChange = (e) => {
    setSettings({ ...settings, selectedMarket: e.target.value });
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (quickCreateRef.current && !quickCreateRef.current.contains(event.target)) {
        setQuickCreateOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global search functionality
  useEffect(() => {
    if (globalSearch.length < 2) {
      setSearchResults([]);
      return;
    }
    const query = globalSearch.toLowerCase();
    const results = [];

    // Search accounts
    accounts?.slice(0, 100).forEach(item => {
      if (item.name?.toLowerCase().includes(query) || item.company?.toLowerCase().includes(query)) {
        results.push({ type: 'Account', ...item, path: `/accounts/${item.id}` });
      }
    });

    // Search leads
    leads?.slice(0, 100).forEach(item => {
      if (item.name?.toLowerCase().includes(query) || item.company?.toLowerCase().includes(query)) {
        results.push({ type: 'Lead', ...item, path: `/leads/${item.id}` });
      }
    });

    // Search companies
    companies?.slice(0, 100).forEach(item => {
      if (item.name?.toLowerCase().includes(query)) {
        results.push({ type: 'Company', ...item, path: `/companies/${item.id}` });
      }
    });

    // Search deals
    deals?.slice(0, 100).forEach(item => {
      if (item.product?.toLowerCase().includes(query) || item.owner?.toLowerCase().includes(query)) {
        results.push({ type: 'Deal', ...item, name: item.product || 'Deal', path: `/deals/${item.id}` });
      }
    });

    setSearchResults(results.slice(0, 8));
  }, [globalSearch, accounts, leads, companies, deals]);

  const handleSearchSelect = (result) => {
    navigate(result.path);
    setGlobalSearch('');
    setShowSearchResults(false);
  };

  const handleQuickCreate = (item) => {
    navigate(item.path);
    setQuickCreateOpen(false);
  };

  // Get current user initials (using first team member or default)
  const currentUser = { name: 'You', initials: 'ME' };

  return (
    <div className="app-layout">
      {/* Mobile menu button */}
      <button
        className="mobile-menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">≡</span>
            {!sidebarCollapsed && (
              <span className="logo-text">TopLine</span>
            )}
          </div>
          <button
            className="sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Market Filter */}
        {allMarkets.length > 0 && !sidebarCollapsed && (
          <div className="sidebar-market-filter">
            <div className="market-filter-label">
              <MapPin size={14} />
              <span>Market</span>
            </div>
            <select
              value={settings.selectedMarket}
              onChange={handleMarketChange}
              className="market-select"
            >
              <option value="all">All Markets</option>
              {allMarkets.map(market => (
                <option key={market} value={market}>{market}</option>
              ))}
            </select>
          </div>
        )}

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
              onClick={() => setSidebarOpen(false)}
              end={to === '/'}
              title={sidebarCollapsed ? label : undefined}
            >
              <Icon size={20} />
              {!sidebarCollapsed && <span>{label}</span>}
              {to === '/activities' && overdueCount > 0 && (
                <span className="nav-badge">{overdueCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {!sidebarCollapsed && (
          <div className="sidebar-footer">
            <div className="powered-by">
              Powered by <strong>Futuri</strong>
            </div>
          </div>
        )}
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-bar-left">
          {/* Global Search */}
          <div className="global-search" ref={searchRef}>
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search accounts, leads, deals..."
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
            />
            {showSearchResults && searchResults.length > 0 && (
              <div className="search-results">
                {searchResults.map((result, idx) => (
                  <div
                    key={`${result.type}-${result.id || idx}`}
                    className="search-result-item"
                    onClick={() => handleSearchSelect(result)}
                  >
                    <span className="search-result-type">{result.type}</span>
                    <span className="search-result-name">{result.name}</span>
                    {result.company && (
                      <span className="search-result-company">{result.company}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="top-bar-right">
          {/* Quick Create Button */}
          <div className="quick-create-wrapper" ref={quickCreateRef}>
            <button
              className="quick-create-btn"
              onClick={() => setQuickCreateOpen(!quickCreateOpen)}
            >
              <Plus size={18} />
              <span>Quick Create</span>
              <ChevronDown size={16} />
            </button>
            {quickCreateOpen && (
              <div className="quick-create-dropdown">
                {quickCreateItems.map(item => (
                  <button
                    key={item.type}
                    className="quick-create-item"
                    onClick={() => handleQuickCreate(item)}
                  >
                    <item.icon size={18} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications */}
          <button className="top-bar-icon-btn" title="Notifications" onClick={() => navigate('/activities')}>
            <Bell size={20} />
            {overdueCount > 0 && <span className="notification-badge">{overdueCount}</span>}
          </button>

          {/* User Avatar */}
          <div className="user-avatar" title={currentUser.name} onClick={() => navigate('/settings')}>
            {currentUser.initials}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}
