import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ClipboardList,
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageSquareWarning,
  Package,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  Smartphone,
  Star,
  Store,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { useMarketplace, type AdminTabId } from '../context/MarketplaceContext';
import { AdminPortalScreen } from '../screens/AdminPortalScreen';
import { AdminAuthGate } from './AdminAuthGate';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { BRAND_ASSETS } from '../data/seedData';
import {
  buildPrioritizedAdminAlerts,
  computeAdminDashboardKPIs,
} from '../utils/adminControlMetrics';

interface NavGroup {
  title: string;
  items: {
    id: AdminTabId;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[];
}

export const WebAdminControlSystem: React.FC = () => {
  const {
    authLoading,
    firebaseUser,
    userProfile,
    canAccessAdmin,
    isCloudAdmin,
    developerMode,
    setDeveloperMode,
    signOutUser,
    shops,
    products,
    adminOrders,
    adminReturnRequests,
    merchantVerifications,
    adminUsers,
    tradeChats,
    governanceConfig,
    updateGovernanceConfig,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [localPreviewActive, setLocalPreviewActive] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' || params.get('preview') === '1';
  });

  useEffect(() => {
    if (localPreviewActive && !developerMode) {
      setDeveloperMode(true);
    }
  }, [localPreviewActive, developerMode, setDeveloperMode]);

  const kpis = useMemo(
    () =>
      computeAdminDashboardKPIs({
        shops,
        products,
        orders: adminOrders,
        returns: adminReturnRequests,
        verifications: merchantVerifications,
        users: adminUsers,
        tradeChats,
      }),
    [shops, products, adminOrders, adminReturnRequests, merchantVerifications, adminUsers, tradeChats]
  );

  const alerts = useMemo(
    () => buildPrioritizedAdminAlerts(kpis, governanceConfig),
    [kpis, governanceConfig]
  );

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        title: 'Operations',
        items: [
          { id: 'overview', label: 'Command Overview', Icon: LayoutDashboard },
          {
            id: 'shops',
            label: 'Shops Directory',
            Icon: Store,
            badge: kpis.pendingShopsCount,
          },
          {
            id: 'verifications',
            label: 'Merchant KYC',
            Icon: FileCheck2,
            badge: kpis.pendingKycCount,
          },
          {
            id: 'products',
            label: 'Products & Coffee',
            Icon: Package,
            badge: kpis.flaggedProductsCount,
          },
        ],
      },
      {
        title: 'Trust & Commerce',
        items: [
          {
            id: 'orders',
            label: 'Orders & Returns',
            Icon: ShoppingBag,
            badge: kpis.openReturnsCount,
          },
          {
            id: 'supervision',
            label: 'Chat Supervision',
            Icon: MessageSquareWarning,
            badge: kpis.chatEscalationsCount,
          },
          { id: 'users', label: 'Users & RBAC', Icon: Users },
          { id: 'reviews', label: 'Reviews', Icon: Star },
        ],
      },
      {
        title: 'System & Mobile Control',
        items: [
          { id: 'categories', label: 'Categories', Icon: FolderKanban },
          { id: 'config', label: 'Platform & Mobile Policy', Icon: Sliders },
          { id: 'audit', label: 'Audit Logs', Icon: ClipboardList },
        ],
      },
    ],
    [kpis]
  );

  const currentTabLabel = useMemo(() => {
    for (const group of navGroups) {
      const found = group.items.find((i) => i.id === activeTab);
      if (found) return found.label;
    }
    return 'Command Overview';
  }, [navGroups, activeTab]);

  if (authLoading && !localPreviewActive) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center p-6 bg-[#F3F6F4] dark:bg-[#031719] text-[#0E2421] dark:text-[#F5FAFA]">
        <img
          src={BRAND_ASSETS.logo}
          alt="Affin Connect"
          className="w-14 h-14 rounded-2xl object-cover border border-[#0F4C44]/25 dark:border-[#00D68F]/35 mb-4"
        />
        <Loader2 className="w-6 h-6 animate-spin text-[#0F4C44] dark:text-[#00D68F] mb-2" />
        <p className="text-xs font-medium text-[#46635E] dark:text-[#A9C0BD]">
          Verifying Web Admin Control session...
        </p>
      </div>
    );
  }

  const authorized = canAccessAdmin || localPreviewActive;
  if (!authorized) {
    return (
      <AdminAuthGate
        onEnterLocalPreview={() => {
          setLocalPreviewActive(true);
          setDeveloperMode(true);
        }}
      />
    );
  }

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-[#D2E0DC] dark:border-[#14443F] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={BRAND_ASSETS.logo}
            alt="Affin Connect"
            className="w-9 h-9 rounded-xl object-cover border border-[#0F4C44]/25 dark:border-[#00D68F]/35 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-display font-extrabold tracking-tight text-[#0F4C44] dark:text-[#F5FAFA] truncate">
              Affin Connect
            </div>
            <div className="text-[11px] font-semibold text-[#047857] dark:text-[#00D68F] truncate">
              Web Admin Control
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[#46635E] dark:text-[#A9C0BD] hover:bg-[#E5F2EE] dark:hover:bg-[#0D3431]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav
        aria-label="Web Admin Control Navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {navGroups.map((group) => (
          <div key={group.title}>
            <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#46635E] dark:text-[#7DA09B]">
              {group.title}
            </div>
            <div className="space-y-1">
              {group.items.map(({ id, label, Icon, badge }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setDrawerOpen(false);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? 'bg-[#0F4C44] dark:bg-[#00D68F]/15 text-[#FCFDFC] dark:text-[#00D68F] shadow-xs'
                        : 'text-[#0E2421] dark:text-[#CDE0DD] hover:bg-[#E5F2EE] dark:hover:bg-[#0D3431]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{label}</span>
                    </span>
                    {badge !== undefined && badge > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#D97706] dark:bg-[#F59E0B] text-white dark:text-[#031719] text-[10px] font-bold font-mono tabular-nums flex items-center justify-center">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-[#D2E0DC] dark:border-[#14443F] space-y-3">
        <div className="rounded-xl bg-[#F3F6F4] dark:bg-[#041D1F] border border-[#D2E0DC] dark:border-[#14443F] p-3">
          <div className="flex items-center gap-2 text-[11px] font-bold text-[#0F4C44] dark:text-[#00D68F]">
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>Flutter Mobile Clients</span>
          </div>
          <p className="text-[11px] text-[#46635E] dark:text-[#A9C0BD] mt-1 leading-relaxed">
            Policy &amp; shop changes sync live to Android/iOS via <code className="font-mono">marketplace_config/global</code>.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#0E2421] dark:text-[#F5FAFA] truncate">
              {firebaseUser?.displayName || userProfile?.displayName || 'Local Admin Preview'}
            </div>
            <div className="text-[10px] font-mono text-[#46635E] dark:text-[#A9C0BD] truncate">
              {isCloudAdmin ? 'CLOUD ADMIN' : 'LOCAL PREVIEW'}
            </div>
          </div>
          {firebaseUser ? (
            <button
              type="button"
              onClick={() => {
                setLocalPreviewActive(false);
                void signOutUser();
              }}
              className="min-h-[36px] px-2.5 rounded-lg border border-[#D2E0DC] dark:border-[#14443F] text-xs font-semibold hover:bg-[#E5F2EE] dark:hover:bg-[#0D3431] flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setLocalPreviewActive(false)}
              className="min-h-[36px] px-2.5 rounded-lg border border-[#D2E0DC] dark:border-[#14443F] text-xs font-semibold hover:bg-[#E5F2EE] dark:hover:bg-[#0D3431]"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#F3F6F4] dark:bg-[#031719] text-[#0E2421] dark:text-[#F5FAFA] flex">
      {/* Desktop Fixed Left Sidebar (264px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:shrink-0 border-r border-[#D2E0DC] dark:border-[#14443F] bg-[#FCFDFC] dark:bg-[#062022] sticky top-0 h-dvh">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[276px] max-w-[85vw] h-full bg-[#FCFDFC] dark:bg-[#062022] border-r border-[#D2E0DC] dark:border-[#14443F] shadow-2xl">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Fluid Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Utility Bar */}
        <header className="sticky top-0 z-30 border-b border-[#D2E0DC] dark:border-[#14443F] bg-[#FCFDFC]/95 dark:bg-[#062022]/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl border border-[#D2E0DC] dark:border-[#14443F] flex items-center justify-center text-[#0E2421] dark:text-[#F5FAFA]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#46635E] dark:text-[#A9C0BD] truncate">
                Web Admin Control System
              </div>
              <h1 className="text-base sm:text-lg font-display font-extrabold tracking-tight text-[#0E2421] dark:text-[#F5FAFA] truncate">
                {currentTabLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                void updateGovernanceConfig(
                  { orderingPaused: !governanceConfig.orderingPaused },
                  governanceConfig.orderingPaused
                    ? 'Resumed marketplace checkout from top bar'
                    : 'Paused marketplace checkout from top bar'
                )
              }
              className={`min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors ${
                governanceConfig.orderingPaused
                  ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                  : 'bg-[#E5F2EE] dark:bg-[#00D68F]/15 text-[#0F4C44] dark:text-[#00D68F] border-[#0F4C44]/20 dark:border-[#00D68F]/30 hover:opacity-90'
              }`}
            >
              {governanceConfig.orderingPaused ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {governanceConfig.orderingPaused ? 'Ordering Paused' : 'Market Live'}
              </span>
            </button>

            <div className="hidden md:block">
              <LanguageSwitcher variant="compact" />
            </div>

            <ThemeToggleButton variant="button" />
          </div>
        </header>

        {/* Prioritized Operational Alerts Strip */}
        {alerts.length > 0 && (
          <div className="border-b border-[#D2E0DC] dark:border-[#14443F] bg-[#FCFDFC] dark:bg-[#051B1D] px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#46635E] dark:text-[#A9C0BD] flex items-center gap-1.5 shrink-0 mr-1">
              <ShieldAlert className="w-3.5 h-3.5 text-[#D97706] dark:text-[#F59E0B]" />
              <span>Priority Queue:</span>
            </span>
            {alerts.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => setActiveTab(alert.targetTab)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                  alert.severity === 'critical'
                    ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30 hover:bg-rose-100'
                    : alert.severity === 'warning'
                    ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30 hover:bg-amber-100'
                    : 'bg-[#E5F2EE] dark:bg-[#00D68F]/10 text-[#0F4C44] dark:text-[#00D68F] border-[#D2E0DC] dark:border-[#14443F]'
                }`}
              >
                <AlertTriangle className="w-3 h-3 shrink-0" />
                <span>{alert.label}</span>
                <span className="font-mono font-bold tabular-nums">({alert.count})</span>
              </button>
            ))}
          </div>
        )}

        {/* Main Workspace Container */}
        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#46635E] dark:text-[#A9C0BD]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#047857] dark:text-[#00D68F]" />
              <span>
                Controlling <strong className="text-[#0E2421] dark:text-[#F5FAFA]">{kpis.totalShopsCount}</strong> shops,{' '}
                <strong className="text-[#0E2421] dark:text-[#F5FAFA]">{kpis.totalUsersCount}</strong> accounts &amp; live Flutter mobile policies
              </span>
            </div>
            <a
              href="/?mode=marketplace"
              className="text-xs font-semibold text-[#0F4C44] dark:text-[#00D68F] hover:underline"
            >
              Open Customer/Seller Preview →
            </a>
          </div>

          <AdminPortalScreen
            tab={activeTab}
            layoutMode="desktop"
            onTabChange={setActiveTab}
          />
        </main>
      </div>
    </div>
  );
};
