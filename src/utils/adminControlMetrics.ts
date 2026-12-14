import type {
  MarketplaceGovernanceConfig,
  MerchantVerification,
  Order,
  Product,
  ReturnRequest,
  Shop,
  TradeChatThread,
  UserProfile,
} from '../types';

export type WebSurfaceMode = 'admin_control' | 'marketplace_preview';

/**
 * Determines whether the root web app renders the dedicated Web Admin Control System
 * (default on `/`) or the legacy mobile web preview (`/?mode=marketplace`).
 */
export function resolveWebSurfaceMode(search: string): WebSurfaceMode {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const mode = (params.get('mode') || '').trim().toLowerCase();
  if (mode === 'marketplace' || mode === 'mobile-preview') {
    return 'marketplace_preview';
  }
  return 'admin_control';
}

export interface AdminDashboardKPIs {
  totalGmvEtb: number;
  activeOrdersCount: number;
  totalShopsCount: number;
  verifiedShopsCount: number;
  pendingShopsCount: number;
  suspendedShopsCount: number;
  tempClosedShopsCount: number;
  pendingKycCount: number;
  flaggedProductsCount: number;
  openReturnsCount: number;
  chatEscalationsCount: number;
  totalUsersCount: number;
  suspendedUsersCount: number;
}

export function computeAdminDashboardKPIs(params: {
  shops: Shop[];
  products: Product[];
  orders: Order[];
  returns: ReturnRequest[];
  verifications: MerchantVerification[];
  users: UserProfile[];
  tradeChats: TradeChatThread[];
}): AdminDashboardKPIs {
  const { shops, products, orders, returns, verifications, users, tradeChats } = params;

  const totalGmvEtb = orders
    .filter((o) => o.orderStatus !== 'canceled' && o.orderStatus !== 'rejected')
    .reduce((acc, o) => acc + (Number.isFinite(o.totalAmount) ? o.totalAmount : 0), 0);

  const activeOrdersCount = orders.filter(
    (o) => !['delivered', 'canceled', 'rejected'].includes(o.orderStatus)
  ).length;

  const verifiedShopsCount = shops.filter(
    (s) => s.status === 'approved' && (!s.verificationStatus || s.verificationStatus === 'approved')
  ).length;

  const pendingShopsCount = shops.filter((s) => s.status === 'pending').length;
  const suspendedShopsCount = shops.filter((s) => s.status === 'suspended').length;
  const tempClosedShopsCount = shops.filter(
    (s) => s.availabilityStatus === 'temporarily_closed'
  ).length;

  const pendingKycCount = verifications.filter((v) => v.status === 'pending_review').length;
  const flaggedProductsCount = products.filter((p) => p.status === 'pending_review').length;
  const openReturnsCount = returns.filter((r) => r.status === 'requested').length;
  const chatEscalationsCount = tradeChats.filter(
    (t) => t.supervisionStatus === 'requested' || t.supervisionStatus === 'active'
  ).length;
  const suspendedUsersCount = users.filter((u) => u.accountStatus === 'suspended').length;

  return {
    totalGmvEtb,
    activeOrdersCount,
    totalShopsCount: shops.length,
    verifiedShopsCount,
    pendingShopsCount,
    suspendedShopsCount,
    tempClosedShopsCount,
    pendingKycCount,
    flaggedProductsCount,
    openReturnsCount,
    chatEscalationsCount,
    totalUsersCount: users.length,
    suspendedUsersCount,
  };
}

export interface PrioritizedAdminAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  label: string;
  count: number;
  targetTab: 'supervision' | 'verifications' | 'shops' | 'orders' | 'products' | 'config';
}

export function buildPrioritizedAdminAlerts(
  kpis: AdminDashboardKPIs,
  config: Pick<MarketplaceGovernanceConfig, 'orderingPaused'>
): PrioritizedAdminAlert[] {
  const alerts: PrioritizedAdminAlert[] = [];

  if (config.orderingPaused) {
    alerts.push({
      id: 'ordering-paused',
      severity: 'critical',
      label: 'Mobile & Web Checkout Paused',
      count: 1,
      targetTab: 'config',
    });
  }
  if (kpis.chatEscalationsCount > 0) {
    alerts.push({
      id: 'chat-escalations',
      severity: 'critical',
      label: 'Chat Mediation Requested',
      count: kpis.chatEscalationsCount,
      targetTab: 'supervision',
    });
  }
  if (kpis.pendingKycCount > 0) {
    alerts.push({
      id: 'pending-kyc',
      severity: 'warning',
      label: 'Merchant KYC Reviews',
      count: kpis.pendingKycCount,
      targetTab: 'verifications',
    });
  }
  if (kpis.pendingShopsCount > 0) {
    alerts.push({
      id: 'pending-shops',
      severity: 'warning',
      label: 'Pending Shop Approvals',
      count: kpis.pendingShopsCount,
      targetTab: 'shops',
    });
  }
  if (kpis.openReturnsCount > 0) {
    alerts.push({
      id: 'open-returns',
      severity: 'warning',
      label: 'Open Return Disputes',
      count: kpis.openReturnsCount,
      targetTab: 'orders',
    });
  }
  if (kpis.flaggedProductsCount > 0) {
    alerts.push({
      id: 'flagged-products',
      severity: 'info',
      label: 'Flagged Products Queue',
      count: kpis.flaggedProductsCount,
      targetTab: 'products',
    });
  }

  return alerts;
}

export function filterAdminShops(
  shops: Shop[],
  params: {
    search?: string;
    status?: 'all' | 'pending' | 'approved' | 'suspended';
    availability?: 'all' | 'active' | 'temporarily_closed' | 'inactive';
  }
): Shop[] {
  const q = (params.search || '').trim().toLowerCase();
  const status = params.status || 'all';
  const availability = params.availability || 'all';

  return shops.filter((shop) => {
    if (status !== 'all' && shop.status !== status) return false;
    const shopAvail = shop.availabilityStatus || 'active';
    if (availability !== 'all' && shopAvail !== availability) return false;
    if (q) {
      const hay = [
        shop.name,
        shop.neighborhood,
        shop.phoneNumber,
        shop.mainCategory || '',
        (shop.productTypes || []).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function validateMobileGovernancePatch(patch: {
  deliveryFeeEtb?: number;
  freeDeliveryThresholdEtb?: number;
  maxOrderAmountEtb?: number;
  maintenanceBanner?: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (
    patch.deliveryFeeEtb !== undefined &&
    (!Number.isFinite(patch.deliveryFeeEtb) || patch.deliveryFeeEtb < 0 || patch.deliveryFeeEtb > 5000)
  ) {
    errors.push('Delivery fee must be between 0 and 5,000 ETB.');
  }
  if (
    patch.freeDeliveryThresholdEtb !== undefined &&
    (!Number.isFinite(patch.freeDeliveryThresholdEtb) ||
      patch.freeDeliveryThresholdEtb < 0 ||
      patch.freeDeliveryThresholdEtb > 100000)
  ) {
    errors.push('Free delivery threshold must be between 0 and 100,000 ETB.');
  }
  if (
    patch.maxOrderAmountEtb !== undefined &&
    (!Number.isFinite(patch.maxOrderAmountEtb) ||
      patch.maxOrderAmountEtb < 500 ||
      patch.maxOrderAmountEtb > 5000000)
  ) {
    errors.push('Max order cap must be between 500 and 5,000,000 ETB.');
  }
  if (
    patch.maintenanceBanner !== undefined &&
    patch.maintenanceBanner.trim().length > 240
  ) {
    errors.push('Maintenance banner must be 240 characters or fewer.');
  }

  return { valid: errors.length === 0, errors };
}
