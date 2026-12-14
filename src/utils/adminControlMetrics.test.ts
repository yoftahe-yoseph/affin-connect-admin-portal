import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPrioritizedAdminAlerts,
  computeAdminDashboardKPIs,
  filterAdminShops,
  resolveWebSurfaceMode,
  validateMobileGovernancePatch,
} from './adminControlMetrics';
import type {
  MerchantVerification,
  Order,
  Product,
  ReturnRequest,
  Shop,
  TradeChatThread,
  UserProfile,
} from '../types';

test('resolveWebSurfaceMode defaults to dedicated Web Admin Control System and routes marketplace preview cleanly', () => {
  assert.equal(resolveWebSurfaceMode(''), 'admin_control');
  assert.equal(resolveWebSurfaceMode('?autostart=1'), 'admin_control');
  assert.equal(resolveWebSurfaceMode('?mode=marketplace'), 'marketplace_preview');
  assert.equal(resolveWebSurfaceMode('?mode=mobile-preview'), 'marketplace_preview');
});

test('computeAdminDashboardKPIs and buildPrioritizedAdminAlerts compute accurate operational counters', () => {
  const shops: Shop[] = [
    {
      shopId: 's1',
      ownerUid: 'u1',
      name: 'Sidama Coffee Roasters',
      slug: 'sidama-coffee',
      description: 'Fresh beans',
      logoUrl: '',
      coverImageUrl: '',
      phoneNumber: '+251911223344',
      city: 'Hawassa',
      neighborhood: 'Piazza',
      address: 'Main Rd',
      deliveryAvailable: true,
      pickupAvailable: true,
      status: 'approved',
      verificationStatus: 'approved',
      availabilityStatus: 'active',
      rating: 4.9,
      reviewCount: 12,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      shopId: 's2',
      ownerUid: 'u2',
      name: 'Tabor Electronics',
      slug: 'tabor-elec',
      description: 'Phones',
      logoUrl: '',
      coverImageUrl: '',
      phoneNumber: '+251922334455',
      city: 'Hawassa',
      neighborhood: 'Tabor',
      address: 'Stall 4',
      deliveryAvailable: true,
      pickupAvailable: true,
      status: 'pending',
      availabilityStatus: 'temporarily_closed',
      rating: 4.5,
      reviewCount: 2,
      createdAt: '2026-01-02T00:00:00Z',
      updatedAt: '2026-01-02T00:00:00Z',
    },
  ];

  const orders: Order[] = [
    {
      orderId: 'o1',
      customerUid: 'c1',
      customerName: 'Abebe',
      customerPhone: '+251911111111',
      shopId: 's1',
      shopOwnerUid: 'u1',
      shopName: 'Sidama Coffee Roasters',
      items: [],
      subtotal: 1500,
      deliveryFee: 80,
      totalAmount: 1580,
      currency: 'ETB',
      fulfillmentMethod: 'delivery',
      neighborhood: 'Piazza',
      paymentMethod: 'telebirr',
      paymentStatus: 'paid',
      orderStatus: 'accepted',
      createdAt: '2026-01-05T00:00:00Z',
      updatedAt: '2026-01-05T00:00:00Z',
    },
    {
      orderId: 'o2',
      customerUid: 'c2',
      customerName: 'Hanna',
      customerPhone: '+251911111112',
      shopId: 's1',
      shopOwnerUid: 'u1',
      shopName: 'Sidama Coffee Roasters',
      items: [],
      subtotal: 900,
      deliveryFee: 0,
      totalAmount: 900,
      currency: 'ETB',
      fulfillmentMethod: 'pickup',
      neighborhood: 'Piazza',
      paymentMethod: 'pay_at_pickup',
      paymentStatus: 'pending',
      orderStatus: 'canceled',
      createdAt: '2026-01-06T00:00:00Z',
      updatedAt: '2026-01-06T00:00:00Z',
    },
  ];

  const products: Product[] = [
    {
      productId: 'p1',
      shopId: 's1',
      shopName: 'Sidama Coffee Roasters',
      name: 'Sidama Roast',
      description: 'Medium roast',
      category: 'coffee',
      price: 750,
      stock: 10,
      isAvailable: true,
      imageUrl: '',
      pickupAvailable: true,
      deliveryAvailable: true,
      status: 'pending_review',
      rating: 4.8,
      reviewCount: 4,
      createdAt: '2026-01-03T00:00:00Z',
      updatedAt: '2026-01-03T00:00:00Z',
    },
  ];

  const returns: ReturnRequest[] = [
    {
      returnId: 'r1',
      orderId: 'o1',
      customerUid: 'c1',
      customerName: 'Abebe',
      shopId: 's1',
      shopName: 'Sidama Coffee Roasters',
      productId: 'p1',
      productName: 'Sidama Roast',
      requestType: 'return',
      reason: 'damaged_item',
      details: 'Seal broken',
      status: 'requested',
      createdAt: '2026-01-07T00:00:00Z',
      updatedAt: '2026-01-07T00:00:00Z',
    },
  ];

  const verifications: MerchantVerification[] = [
    {
      verificationId: 'v1',
      shopId: 's2',
      ownerUid: 'u2',
      shopName: 'Tabor Electronics',
      businessLegalName: 'Tabor Electronics PLC',
      licenseNumber: 'ET-HAW-2026-901',
      tinNumber: '0044112233',
      issuingAuthority: 'Sidama Trade Bureau',
      licenseImageDataUrl: '',
      status: 'pending_review',
      submittedAt: '2026-01-04T00:00:00Z',
      updatedAt: '2026-01-04T00:00:00Z',
    },
  ];

  const users: UserProfile[] = [
    {
      uid: 'u1',
      displayName: 'Seller One',
      email: 's1@example.com',
      role: 'seller',
      accountStatus: 'active',
      preferredLanguage: 'en',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      uid: 'u9',
      displayName: 'Flagged User',
      email: 'bad@example.com',
      role: 'customer',
      accountStatus: 'suspended',
      preferredLanguage: 'en',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ];

  const tradeChats: TradeChatThread[] = [
    {
      threadId: 'chat-1',
      threadType: 'order',
      orderId: 'o1',
      orderCode: 'ORD-O1',
      shopId: 's1',
      shopName: 'Sidama Coffee Roasters',
      buyerUid: 'c1',
      buyerName: 'Abebe',
      sellerUid: 'u1',
      sellerName: 'Seller One',
      supervisionStatus: 'requested',
      lastMessage: 'Need admin mediation',
      lastSenderUid: 'c1',
      lastSenderRole: 'buyer',
      lastMessageAt: '2026-01-06T00:00:00Z',
      createdAt: '2026-01-06T00:00:00Z',
      updatedAt: '2026-01-06T00:00:00Z',
    },
  ];

  const kpis = computeAdminDashboardKPIs({
    shops,
    products,
    orders,
    returns,
    verifications,
    users,
    tradeChats,
  });

  assert.equal(kpis.totalGmvEtb, 1580);
  assert.equal(kpis.activeOrdersCount, 1);
  assert.equal(kpis.verifiedShopsCount, 1);
  assert.equal(kpis.pendingShopsCount, 1);
  assert.equal(kpis.tempClosedShopsCount, 1);
  assert.equal(kpis.pendingKycCount, 1);
  assert.equal(kpis.flaggedProductsCount, 1);
  assert.equal(kpis.openReturnsCount, 1);
  assert.equal(kpis.chatEscalationsCount, 1);
  assert.equal(kpis.suspendedUsersCount, 1);

  const alerts = buildPrioritizedAdminAlerts(kpis, { orderingPaused: true });
  assert.equal(alerts[0]?.id, 'ordering-paused');
  assert.equal(alerts[1]?.id, 'chat-escalations');
  assert.equal(alerts.length, 6);
});

test('filterAdminShops filters by search, status, and availability cleanly', () => {
  const shops: Shop[] = [
    {
      shopId: 's1',
      ownerUid: 'u1',
      name: 'Piazza Coffee',
      slug: 'piazza-coffee',
      description: 'Roasters',
      logoUrl: '',
      coverImageUrl: '',
      phoneNumber: '+251911223344',
      city: 'Hawassa',
      neighborhood: 'Piazza',
      address: 'Main',
      mainCategory: 'coffee',
      productTypes: ['Green Beans'],
      deliveryAvailable: true,
      pickupAvailable: true,
      status: 'approved',
      availabilityStatus: 'active',
      rating: 4.8,
      reviewCount: 10,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      shopId: 's2',
      ownerUid: 'u2',
      name: 'Atote Groceries',
      slug: 'atote-groceries',
      description: 'Fresh produce',
      logoUrl: '',
      coverImageUrl: '',
      phoneNumber: '+251922334455',
      city: 'Hawassa',
      neighborhood: 'Atote',
      address: 'Road 2',
      mainCategory: 'groceries',
      productTypes: ['Spices'],
      deliveryAvailable: true,
      pickupAvailable: true,
      status: 'approved',
      availabilityStatus: 'temporarily_closed',
      rating: 4.6,
      reviewCount: 5,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ];

  assert.equal(filterAdminShops(shops, { availability: 'temporarily_closed' }).length, 1);
  assert.equal(filterAdminShops(shops, { search: 'green beans' })[0]?.shopId, 's1');
});

test('validateMobileGovernancePatch rejects invalid policy bounds', () => {
  assert.equal(
    validateMobileGovernancePatch({
      deliveryFeeEtb: 100,
      freeDeliveryThresholdEtb: 2000,
      maxOrderAmountEtb: 250000,
      maintenanceBanner: 'Scheduled window at 23:00 EAT',
    }).valid,
    true
  );

  const bad = validateMobileGovernancePatch({
    deliveryFeeEtb: -10,
    maxOrderAmountEtb: 100,
    maintenanceBanner: 'x'.repeat(260),
  });
  assert.equal(bad.valid, false);
  assert.equal(bad.errors.length, 3);
});
