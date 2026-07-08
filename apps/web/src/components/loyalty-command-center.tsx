'use client';

import { type CSSProperties, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import {
  Activity,
  BadgeCheck,
  Bell,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Crown,
  Database,
  Gift,
  Hotel,
  LineChart,
  Menu,
  MessageSquareMore,
  PanelRightOpen,
  Plane,
  RadioTower,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  WalletCards,
  X
} from 'lucide-react';

import {
  demoMembers,
  demoProperties,
  tierThresholds,
  type LoyaltyTier,
  type PortfolioMetric
} from '@hotel-loyalty/shared/domain';

interface LiveEvent {
  id: string;
  type: string;
  label: string;
  market: string;
  time: string;
  value: string;
  tone: 'blue' | 'green' | 'amber' | 'red';
}

interface OfferControl {
  id: string;
  name: string;
  segment: string;
  lift: string;
  budget: string;
  status: 'Live' | 'Review' | 'Draft';
  market: string;
  owner: string;
}

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  severity: 'info' | 'success' | 'warning';
  unread: boolean;
}

interface ServiceCase {
  id: string;
  kind: 'stay' | 'certificate' | 'upgrade';
  label: string;
  age: string;
  status: 'Open' | 'Resolved';
}

interface SearchResult {
  id: string;
  type: 'Member' | 'Property' | 'Offer' | 'Market';
  label: string;
  meta: string;
}

const formatter = new Intl.NumberFormat('en-US');
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
});

const metrics: PortfolioMetric[] = [
  { label: 'Active members', value: '24.8M', trend: '+8.4% YoY', sentiment: 'positive' },
  { label: 'Member revenue', value: '$2.84B', trend: '+12.1% YoY', sentiment: 'positive' },
  { label: 'Direct booking mix', value: '68.7%', trend: '+4.2 pts', sentiment: 'positive' },
  { label: 'Redemption liability', value: '$418M', trend: '-1.8% QoQ', sentiment: 'neutral' }
];

const marketRows = [
  { market: 'Americas', members: '11.2M', adr: '$248', occupancy: '78%', risk: 'Low' },
  { market: 'EMEA', members: '6.7M', adr: '$292', occupancy: '74%', risk: 'Medium' },
  { market: 'APAC', members: '5.9M', adr: '$221', occupancy: '81%', risk: 'Low' },
  { market: 'Luxury', members: '1.0M', adr: '$518', occupancy: '69%', risk: 'Watch' }
];

const initialOffers: OfferControl[] = [
  {
    id: 'off_1',
    name: 'Double elite nights',
    segment: 'Road warrior',
    lift: '+18%',
    budget: '$4.2M',
    status: 'Live',
    market: 'Global',
    owner: 'Growth ops'
  },
  {
    id: 'off_2',
    name: 'Suite night accelerator',
    segment: 'Platinum+',
    lift: '+11%',
    budget: '$1.1M',
    status: 'Review',
    market: 'Luxury',
    owner: 'Elite experience'
  },
  {
    id: 'off_3',
    name: 'Dining earn boost',
    segment: 'Urban leisure',
    lift: '+9%',
    budget: '$860K',
    status: 'Live',
    market: 'APAC',
    owner: 'Partnerships'
  }
];

const initialNotifications: NotificationItem[] = [
  {
    id: 'note_1',
    title: 'Tier review batch approved',
    detail: '248 Titanium reviews cleared for nightly processing.',
    severity: 'success',
    unread: true
  },
  {
    id: 'note_2',
    title: 'Redemption liability watch',
    detail: 'Luxury portfolio is 3.2 pts above monthly forecast.',
    severity: 'warning',
    unread: true
  },
  {
    id: 'note_3',
    title: 'Kafka stream healthy',
    detail: 'Gateway heartbeat received from loyalty.events.',
    severity: 'info',
    unread: false
  }
];

const initialServiceQueue: ServiceCase[] = [
  { id: 'svc_1', kind: 'stay', label: 'Platinum missing stay matched', age: '2m', status: 'Open' },
  { id: 'svc_2', kind: 'certificate', label: 'Certificate extension approved', age: '7m', status: 'Open' },
  { id: 'svc_3', kind: 'upgrade', label: 'Upgrade exception routed', age: '14m', status: 'Open' }
];

const stayBars = [58, 74, 63, 88, 79, 92, 84, 96, 72, 81, 90, 87];

const initialEvents: LiveEvent[] = [
  {
    id: 'evt_ui_1',
    type: 'stay.posted',
    label: 'Elite stay posted for Ananya Rao',
    market: 'Bengaluru',
    time: '10:15',
    value: '+18,400 pts',
    tone: 'green'
  },
  {
    id: 'evt_ui_2',
    type: 'benefit.redeemed',
    label: 'Suite award confirmed at Harborline Dubai',
    market: 'Dubai',
    time: '10:18',
    value: '1 award',
    tone: 'blue'
  },
  {
    id: 'evt_ui_3',
    type: 'tier.reviewed',
    label: 'Titanium review queue cleared',
    market: 'Global',
    time: '10:22',
    value: '248 members',
    tone: 'amber'
  }
];

const generatedEvents: LiveEvent[] = [
  {
    id: 'evt_ui_4',
    type: 'points.adjusted',
    label: 'Service recovery points approved',
    market: 'New York',
    time: 'Live',
    value: '+12,000 pts',
    tone: 'green'
  },
  {
    id: 'evt_ui_5',
    type: 'offer.activated',
    label: 'Dining earn boost activated',
    market: 'Singapore',
    time: 'Live',
    value: '18K members',
    tone: 'blue'
  },
  {
    id: 'evt_ui_6',
    type: 'stay.posted',
    label: 'Corporate folio matched to profile',
    market: 'London',
    time: 'Live',
    value: '+6 nights',
    tone: 'amber'
  }
];

const navItems = [
  { label: 'Command', icon: Activity },
  { label: 'Members', icon: Users },
  { label: 'Properties', icon: Hotel },
  { label: 'Offers', icon: Gift },
  { label: 'Ledger', icon: Database },
  { label: 'Revenue', icon: LineChart }
] as const;

type NavLabel = (typeof navItems)[number]['label'];

const sectionAnchors: Record<NavLabel, string> = {
  Command: 'command-metrics',
  Members: 'member-panel',
  Properties: 'property-panel',
  Offers: 'offer-panel',
  Ledger: 'ledger-panel',
  Revenue: 'revenue-panel'
};

const sectionCopy: Record<NavLabel, { title: string; body: string }> = {
  Command: {
    title: 'Command overview',
    body: 'Portfolio KPIs, realtime loyalty events, and current execution health are in focus.'
  },
  Members: {
    title: 'Member operations',
    body: 'Member 360, tier progress, preferences, and wallet context are ready for service teams.'
  },
  Properties: {
    title: 'Property demand',
    body: 'High-value hotels are ranked by loyalty demand, upgrade pressure, and elite arrival density.'
  },
  Offers: {
    title: 'Offer governance',
    body: 'Campaign controls support launch, approval, and segment-level budget stewardship.'
  },
  Ledger: {
    title: 'Financial controls',
    body: 'Issued points, redemptions, breakage, and liability trend controls are under review.'
  },
  Revenue: {
    title: 'Revenue velocity',
    body: 'Elite-night production, direct booking mix, and stay qualification are filtered for action.'
  }
};

const tierColor: Record<LoyaltyTier, string> = {
  Member: '#64748b',
  Silver: '#8c9aa9',
  Gold: '#b88914',
  Platinum: '#587085',
  Titanium: '#4f5665',
  Ambassador: '#7f1d1d'
};

const serviceIcon = {
  stay: BadgeCheck,
  certificate: Gift,
  upgrade: Hotel
} satisfies Record<ServiceCase['kind'], typeof BadgeCheck>;

const createClientId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;

export function LoyaltyCommandCenter() {
  const [selectedMemberId, setSelectedMemberId] = useState(demoMembers[0].id);
  const [events, setEvents] = useState<LiveEvent[]>(initialEvents);
  const [offers, setOffers] = useState<OfferControl[]>(initialOffers);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [serviceQueue, setServiceQueue] = useState<ServiceCase[]>(initialServiceQueue);
  const [selectedPropertyCode, setSelectedPropertyCode] = useState(demoProperties[0].code);
  const [activeSection, setActiveSection] = useState<NavLabel>('Command');
  const [isConnected, setIsConnected] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isOpsPanelOpen, setIsOpsPanelOpen] = useState(false);
  const [activeMarket, setActiveMarket] = useState(marketRows[0].market);
  const [velocityFilter, setVelocityFilter] = useState({
    market: 'Global',
    period: '2026 YTD',
    segment: 'Elite'
  });
  const [offerName, setOfferName] = useState('Weekend accelerator');
  const [offerAudience, setOfferAudience] = useState('Platinum+');
  const [offerBudget, setOfferBudget] = useState('750000');
  const [offerMarket, setOfferMarket] = useState('Global');
  const [toast, setToast] = useState<string | null>(null);
  const [insight, setInsight] = useState(sectionCopy.Command);

  const member = useMemo(
    () => demoMembers.find((candidate) => candidate.id === selectedMemberId) ?? demoMembers[0],
    [selectedMemberId]
  );

  const selectedProperty = useMemo(
    () => demoProperties.find((property) => property.code === selectedPropertyCode) ?? demoProperties[0],
    [selectedPropertyCode]
  );

  const activeMarketRow = useMemo(
    () => marketRows.find((row) => row.market === activeMarket) ?? marketRows[0],
    [activeMarket]
  );

  const progress = useMemo(() => {
    const tierBase = tierThresholds[member.tier];
    const nextTier = tierThresholds[member.nextTier];
    const range = Math.max(nextTier - tierBase, 1);
    return Math.min(100, Math.round(((member.annualNights - tierBase) / range) * 100));
  }, [member]);

  const filteredStayBars = useMemo(() => {
    const marketMultiplier: Record<string, number> = {
      Global: 1,
      Americas: 0.92,
      EMEA: 0.84,
      APAC: 1.06,
      Luxury: 0.78
    };
    const segmentMultiplier: Record<string, number> = {
      Elite: 1,
      Corporate: 0.88,
      Leisure: 0.76,
      Ambassador: 1.16
    };
    const periodMultiplier = velocityFilter.period === 'Last 30 days' ? 0.72 : velocityFilter.period === 'Next 60 days' ? 0.91 : 1;
    const factor =
      (marketMultiplier[velocityFilter.market] ?? 1) *
      (segmentMultiplier[velocityFilter.segment] ?? 1) *
      periodMultiplier;

    return stayBars.map((height) => Math.max(18, Math.min(100, Math.round(height * factor))));
  }, [velocityFilter]);

  const unreadCount = notifications.filter((notification) => notification.unread).length;

  const searchResults = useMemo<SearchResult[]>(() => {
    const results: SearchResult[] = [
      ...demoMembers.map((profile) => ({
        id: profile.id,
        type: 'Member' as const,
        label: profile.fullName,
        meta: `${profile.tier} · ${formatter.format(profile.pointsBalance)} points`
      })),
      ...demoProperties.map((property) => ({
        id: property.code,
        type: 'Property' as const,
        label: property.name,
        meta: `${property.brand} · ${property.market}`
      })),
      ...offers.map((offer) => ({
        id: offer.id,
        type: 'Offer' as const,
        label: offer.name,
        meta: `${offer.status} · ${offer.segment} · ${offer.budget}`
      })),
      ...marketRows.map((row) => ({
        id: row.market,
        type: 'Market' as const,
        label: row.market,
        meta: `${row.members} members · ${row.occupancy} occupancy`
      }))
    ];

    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return results.slice(0, 8);
    }

    return results
      .filter((result) => `${result.type} ${result.label} ${result.meta}`.toLowerCase().includes(query))
      .slice(0, 10);
  }, [offers, searchTerm]);

  const pushEvent = (event: Omit<LiveEvent, 'id' | 'time'> & { time?: string }) => {
    setEvents((current) => [
      {
        ...event,
        id: createClientId('evt_ui'),
        time: event.time ?? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      ...current
    ].slice(0, 6));
  };

  const notify = (title: string, detail: string, severity: NotificationItem['severity'] = 'info') => {
    setNotifications((current) => [
      {
        id: createClientId('note'),
        title,
        detail,
        severity,
        unread: true
      },
      ...current
    ].slice(0, 6));
    setToast(title);
  };

  const navigateTo = (label: NavLabel) => {
    setActiveSection(label);
    setInsight(sectionCopy[label]);
    setIsOpsPanelOpen(false);
    pushEvent({
      type: 'workspace.focused',
      label: `${label} workspace opened`,
      market: 'Global',
      value: label,
      tone: 'blue'
    });

    window.requestAnimationFrame(() => {
      document.getElementById(sectionAnchors[label])?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  };

  const selectSearchResult = (result: SearchResult) => {
    if (result.type === 'Member') {
      setSelectedMemberId(result.id);
      setInsight({
        title: 'Member profile loaded',
        body: `${result.label} is now active in Member 360.`
      });
      navigateTo('Members');
    }

    if (result.type === 'Property') {
      setSelectedPropertyCode(result.id);
      setInsight({
        title: 'Property selected',
        body: `${result.label} is now active in the property demand panel.`
      });
      navigateTo('Properties');
    }

    if (result.type === 'Offer') {
      setInsight({
        title: 'Offer selected',
        body: `${result.label} is ready for governance review.`
      });
      navigateTo('Offers');
    }

    if (result.type === 'Market') {
      setActiveMarket(result.id);
      setVelocityFilter((current) => ({ ...current, market: result.id }));
      setInsight({
        title: 'Market focus updated',
        body: `${result.label} is now driving portfolio and stay velocity context.`
      });
      navigateTo('Command');
    }

    setIsSearchOpen(false);
    setSearchTerm('');
    pushEvent({
      type: 'search.selected',
      label: `${result.type} selected: ${result.label}`,
      market: result.type === 'Market' ? result.label : 'Global',
      value: result.type,
      tone: 'blue'
    });
  };

  const launchOffer = () => {
    const trimmedName = offerName.trim();
    if (!trimmedName) {
      notify('Offer name required', 'Campaign governance blocked an unnamed launch.', 'warning');
      return;
    }

    const budgetNumber = Number(offerBudget);
    const budgetLabel = Number.isFinite(budgetNumber) && budgetNumber > 0 ? currency.format(budgetNumber) : '$500K';
    const nextOffer: OfferControl = {
      id: createClientId('off'),
      name: trimmedName,
      segment: offerAudience,
      lift: '+7%',
      budget: budgetLabel,
      status: 'Review',
      market: offerMarket,
      owner: 'Growth ops'
    };

    setOffers((current) => [nextOffer, ...current]);
    setIsOfferModalOpen(false);
    setActiveSection('Offers');
    setInsight({
      title: 'Offer submitted',
      body: `${trimmedName} entered governance review for ${offerAudience}.`
    });
    notify('Offer routed for approval', `${trimmedName} is queued with ${budgetLabel} budget.`, 'success');
    pushEvent({
      type: 'offer.activated',
      label: `${trimmedName} routed to governance`,
      market: offerMarket,
      value: budgetLabel,
      tone: 'blue'
    });

    window.requestAnimationFrame(() => {
      document.getElementById('offer-panel')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  };

  const approveOffer = (offerId: string) => {
    const target = offers.find((offer) => offer.id === offerId);
    setOffers((current) =>
      current.map((offer) => (offer.id === offerId ? { ...offer, status: 'Live' } : offer))
    );

    if (target) {
      notify('Campaign approved', `${target.name} is now live for ${target.segment}.`, 'success');
      pushEvent({
        type: 'offer.activated',
        label: `${target.name} moved to live`,
        market: target.market,
        value: target.budget,
        tone: 'green'
      });
    }
  };

  const routeOffer = (offerId: string) => {
    const target = offers.find((offer) => offer.id === offerId);
    setOffers((current) =>
      current.map((offer) => (offer.id === offerId ? { ...offer, status: 'Review' } : offer))
    );

    if (target) {
      notify('Risk review opened', `${target.name} was routed to finance and legal controls.`, 'warning');
      pushEvent({
        type: 'offer.reviewed',
        label: `${target.name} routed to risk review`,
        market: target.market,
        value: 'Review',
        tone: 'amber'
      });
    }
  };

  const resolveServiceCase = (caseId: string) => {
    const target = serviceQueue.find((item) => item.id === caseId);
    setServiceQueue((current) =>
      current.map((item) => (item.id === caseId ? { ...item, status: 'Resolved' } : item))
    );

    if (target) {
      notify('Service case resolved', target.label, 'success');
      pushEvent({
        type: 'service.resolved',
        label: target.label,
        market: member.preferredMarkets[0] ?? 'Global',
        value: 'Resolved',
        tone: 'green'
      });
    }
  };

  const selectProperty = (propertyCode: string) => {
    const property = demoProperties.find((candidate) => candidate.code === propertyCode);
    if (!property) {
      return;
    }

    setSelectedPropertyCode(propertyCode);
    setInsight({
      title: 'Property demand selected',
      body: `${property.name} is active with elite-arrival, upgrade, and redemption context.`
    });
    pushEvent({
      type: 'property.selected',
      label: `${property.name} demand profile opened`,
      market: property.market,
      value: property.code,
      tone: 'blue'
    });
  };

  const applyVelocityFilter = () => {
    setIsFilterOpen(false);
    setActiveMarket(velocityFilter.market === 'Global' ? activeMarket : velocityFilter.market);
    notify('Velocity filter applied', `${velocityFilter.market} · ${velocityFilter.segment} · ${velocityFilter.period}`, 'info');
    pushEvent({
      type: 'velocity.filtered',
      label: 'Stay velocity filter applied',
      market: velocityFilter.market,
      value: velocityFilter.segment,
      tone: 'blue'
    });
  };

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_REALTIME_URL ?? 'http://localhost:3333/loyalty-events', {
      transports: ['websocket'],
      reconnectionAttempts: 3
    });

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('loyalty.event', (event: Partial<LiveEvent>) => {
      setEvents((current) => [
        {
          id: event.id ?? `evt_socket_${Date.now()}`,
          type: event.type ?? 'loyalty.event',
          label: event.label ?? 'Loyalty event received',
          market: event.market ?? 'Global',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          value: event.value ?? 'Updated',
          tone: event.tone ?? 'blue'
        },
        ...current
      ].slice(0, 6));
    });

    return () => {
      socket.close();
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const event = generatedEvents[Math.floor(Math.random() * generatedEvents.length)];
      setEvents((current) => [
        {
          ...event,
          id: createClientId(event.id),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...current
      ].slice(0, 6));
    }, 9000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <main className="loyaltyShell">
      <aside className="sidebar" aria-label="Primary">
        <button className="brandMark" type="button" aria-label="Reset command center" title="Command center" onClick={() => navigateTo('Command')}>
          <Crown size={24} />
        </button>
        <nav className="navStack">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={item.label === activeSection ? 'navButton active' : 'navButton'}
                key={item.label}
                type="button"
                aria-label={item.label}
                title={item.label}
                onClick={() => navigateTo(item.label)}
              >
                <Icon size={20} />
                <span className="navTooltip">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <button
          className={isOpsPanelOpen ? 'navButton active' : 'navButton'}
          type="button"
          aria-label="Open menu"
          title="Platform menu"
          onClick={() => setIsOpsPanelOpen((current) => !current)}
        >
          <Menu size={20} />
          <span className="navTooltip">Platform</span>
        </button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Aurum Rewards</p>
            <h1>Loyalty command center</h1>
          </div>
          <div className="topbarActions">
            <button
              className={isConnected ? 'livePill connected' : 'livePill'}
              type="button"
              onClick={() => {
                pushEvent({
                  type: 'stream.heartbeat',
                  label: isConnected ? 'Kafka heartbeat acknowledged' : 'Local stream heartbeat sent',
                  market: 'Global',
                  value: isConnected ? 'Live' : 'Local',
                  tone: isConnected ? 'green' : 'blue'
                });
                notify('Realtime heartbeat sent', isConnected ? 'Gateway stream acknowledged the event.' : 'Local fallback stream recorded the event.', 'info');
              }}
            >
              <RadioTower size={16} />
              <span>{isConnected ? 'Kafka live' : 'Local stream'}</span>
            </button>
            <button
              className="iconButton"
              type="button"
              aria-label="Search members"
              title="Search"
              onClick={() => {
                setIsSearchOpen(true);
                setIsNotificationsOpen(false);
              }}
            >
              <Search size={18} />
            </button>
            <button
              className="iconButton notificationButton"
              type="button"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => {
                setIsNotificationsOpen((current) => !current);
                setIsSearchOpen(false);
              }}
            >
              <Bell size={18} />
              {unreadCount > 0 ? <span>{unreadCount}</span> : null}
            </button>
            <button className="primaryButton" type="button" onClick={() => setIsOfferModalOpen(true)}>
              <Sparkles size={18} />
              Launch offer
            </button>
          </div>
        </header>

        <section className="contextBand" aria-live="polite">
          <div>
            <p className="eyebrow">{activeSection} workspace</p>
            <h2>{insight.title}</h2>
          </div>
          <p>{insight.body}</p>
          <button className="miniButton" type="button" onClick={() => setIsOpsPanelOpen(true)}>
            <PanelRightOpen size={16} />
            Platform health
          </button>
        </section>

        <section className="metricGrid" id="command-metrics" aria-label="Portfolio metrics">
          {metrics.map((metric) => (
            <button
              className="metricCard"
              key={metric.label}
              type="button"
              onClick={() => {
                setInsight({
                  title: metric.label,
                  body: `${metric.value} with ${metric.trend} is now pinned for executive review.`
                });
                pushEvent({
                  type: 'metric.pinned',
                  label: `${metric.label} pinned`,
                  market: 'Global',
                  value: metric.value,
                  tone: metric.sentiment === 'negative' ? 'red' : metric.sentiment === 'neutral' ? 'amber' : 'green'
                });
              }}
            >
              <span className={`sentiment ${metric.sentiment}`} />
              <p>{metric.label}</p>
              <strong>{metric.value}</strong>
              <small>{metric.trend}</small>
            </button>
          ))}
        </section>

        <section className="dashboardGrid">
          <article className="memberPanel" id="member-panel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Member 360</p>
                <h2>{member.fullName}</h2>
              </div>
              <label className="selectShell">
                <select
                  value={selectedMemberId}
                  onChange={(event) => {
                    setSelectedMemberId(event.target.value);
                    const selected = demoMembers.find((candidate) => candidate.id === event.target.value);
                    if (selected) {
                      setInsight({
                        title: 'Member profile loaded',
                        body: `${selected.fullName} is active for service, offers, and tier analysis.`
                      });
                    }
                  }}
                >
                  {demoMembers.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.fullName}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </label>
            </div>

            <div className="memberHero">
              <div className="tierBadge" style={{ '--tier-color': tierColor[member.tier] } as CSSProperties}>
                <Crown size={22} />
                <span>{member.tier}</span>
              </div>
              <div>
                <p>{member.email}</p>
                <strong>{formatter.format(member.pointsBalance)} points</strong>
              </div>
            </div>

            <div className="tierProgress">
              <div className="progressLabels">
                <span>{member.annualNights} annual nights</span>
                <span>{member.nextTierNightsRequired} to {member.nextTier}</span>
              </div>
              <div className="progressTrack">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="memberStats">
              <button
                type="button"
                onClick={() => {
                  setInsight({
                    title: 'Lifetime stay ledger',
                    body: `${member.fullName} has ${member.lifetimeNights} verified lifetime nights.`
                  });
                }}
              >
                <CalendarClock size={18} />
                <span>{member.lifetimeNights}</span>
                <small>Lifetime nights</small>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateTo('Ledger');
                  setInsight({
                    title: 'Benefit wallet opened',
                    body: `${member.fullName} has 14 open benefits ready for servicing.`
                  });
                }}
              >
                <WalletCards size={18} />
                <span>14</span>
                <small>Open benefits</small>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMarket(member.preferredMarkets[0]);
                  setVelocityFilter((current) => ({ ...current, market: member.preferredMarkets[0] }));
                  setInsight({
                    title: 'Preferred market focused',
                    body: `${member.preferredMarkets[0]} is now active across portfolio context.`
                  });
                }}
              >
                <Plane size={18} />
                <span>{member.preferredMarkets[0]}</span>
                <small>Top market</small>
              </button>
            </div>
          </article>

          <article className="revenuePanel" id="revenue-panel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Stay velocity</p>
                <h2>Elite qualification</h2>
              </div>
              <button
                className="iconButton"
                type="button"
                aria-label="Filter stay velocity"
                title="Filter stay velocity"
                onClick={() => setIsFilterOpen((current) => !current)}
              >
                <SlidersHorizontal size={18} />
              </button>
            </div>
            {isFilterOpen ? (
              <div className="filterPanel">
                <label htmlFor="velocity-market">
                  Market
                  <select id="velocity-market" value={velocityFilter.market} onChange={(event) => setVelocityFilter((current) => ({ ...current, market: event.target.value }))}>
                    {['Global', 'Americas', 'EMEA', 'APAC', 'Luxury'].map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <label htmlFor="velocity-period">
                  Period
                  <select id="velocity-period" value={velocityFilter.period} onChange={(event) => setVelocityFilter((current) => ({ ...current, period: event.target.value }))}>
                    {['2026 YTD', 'Last 30 days', 'Next 60 days'].map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <label htmlFor="velocity-segment">
                  Segment
                  <select id="velocity-segment" value={velocityFilter.segment} onChange={(event) => setVelocityFilter((current) => ({ ...current, segment: event.target.value }))}>
                    {['Elite', 'Corporate', 'Leisure', 'Ambassador'].map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <button className="miniButton dark" type="button" onClick={applyVelocityFilter}>
                  <Check size={16} />
                  Apply
                </button>
              </div>
            ) : null}
            <div className="barChart" aria-label="Monthly elite-night activity">
              {filteredStayBars.map((height, index) => (
                <button
                  key={`${height}-${index}`}
                  type="button"
                  aria-label={`Month ${index + 1} velocity ${height}%`}
                  style={{ height: `${height}%` }}
                  onClick={() => {
                    setInsight({
                      title: `Month ${index + 1} velocity`,
                      body: `${velocityFilter.market} ${velocityFilter.segment} production is tracking at ${height}% for ${velocityFilter.period}.`
                    });
                  }}
                />
              ))}
            </div>
            <div className="chartFooter">
              <span>{velocityFilter.market}</span>
              <span>{velocityFilter.segment}</span>
              <span>{velocityFilter.period}</span>
            </div>
          </article>

          <article className="livePanel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Realtime operations</p>
                <h2>Event stream</h2>
              </div>
              <Activity size={20} />
            </div>
            <div className="eventList">
              {events.map((event) => (
                <button
                  className="eventRow"
                  key={event.id}
                  type="button"
                  onClick={() =>
                    setInsight({
                      title: event.type,
                      body: `${event.label} · ${event.market} · ${event.value}`
                    })
                  }
                >
                  <span className={`eventDot ${event.tone}`} />
                  <span>
                    <strong>{event.label}</strong>
                    <small>{event.type} · {event.market} · {event.time}</small>
                  </span>
                  <em>{event.value}</em>
                </button>
              ))}
            </div>
          </article>

          <article className="portfolioPanel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Portfolio</p>
                <h2>Market health</h2>
              </div>
              <Building2 size={20} />
            </div>
            <div className="marketTable">
              <div className="tableHead">
                <span>Market</span>
                <span>Members</span>
                <span>ADR</span>
                <span>Risk</span>
              </div>
              {marketRows.map((row) => (
                <button
                  className={row.market === activeMarket ? 'tableRow active' : 'tableRow'}
                  key={row.market}
                  type="button"
                  onClick={() => {
                    setActiveMarket(row.market);
                    setVelocityFilter((current) => ({ ...current, market: row.market }));
                    setInsight({
                      title: `${row.market} health`,
                      body: `${row.members} members, ${row.occupancy} occupancy, ${row.adr} ADR, ${row.risk.toLowerCase()} risk posture.`
                    });
                  }}
                >
                  <strong>{row.market}</strong>
                  <span>{row.members}</span>
                  <span>{row.adr}</span>
                  <span className={`risk risk${row.risk}`}>{row.risk}</span>
                </button>
              ))}
            </div>
            <div className="marketDetail">
              <strong>{activeMarketRow.market} control point</strong>
              <span>{activeMarketRow.occupancy} occupancy · {activeMarketRow.adr} ADR · {activeMarketRow.risk} risk</span>
            </div>
          </article>

          <article className="propertyPanel" id="property-panel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">High-value properties</p>
                <h2>Member demand</h2>
              </div>
              <TrendingUp size={20} />
            </div>
            <div className="propertyStrip">
              {demoProperties.map((property) => (
                <button
                  className={property.code === selectedPropertyCode ? 'propertyTile active' : 'propertyTile'}
                  key={property.code}
                  type="button"
                  onClick={() => selectProperty(property.code)}
                >
                  <img src={property.imageUrl} alt={property.name} />
                  <span className="propertyCaption">
                    <strong>{property.name}</strong>
                    <span>{property.brand} · {property.market}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className="propertyDetail">
              <strong>{selectedProperty.name}</strong>
              <span>{selectedProperty.market} · {selectedProperty.brand} · 42 elite arrivals tonight</span>
              <button className="miniButton" type="button" onClick={() => navigateTo('Revenue')}>
                <TrendingUp size={16} />
                View demand
              </button>
            </div>
          </article>

          <article className="offerPanel" id="offer-panel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Offer governance</p>
                <h2>Campaign controls</h2>
              </div>
              <ShieldCheck size={20} />
            </div>
            <div className="offerList">
              {offers.map((offer) => (
                <div className="offerRow" key={offer.id}>
                  <button
                    type="button"
                    className="offerSummary"
                    onClick={() =>
                      setInsight({
                        title: offer.name,
                        body: `${offer.segment} · ${offer.market} · ${offer.owner} · ${offer.budget}`
                      })
                    }
                  >
                    <strong>{offer.name}</strong>
                    <small>{offer.segment} · {offer.market}</small>
                  </button>
                  <span>{offer.lift}</span>
                  <span>{offer.budget}</span>
                  <em className={`statusPill status${offer.status}`}>{offer.status}</em>
                  <div className="rowActions">
                    <button className="miniIconButton" type="button" aria-label={`Approve ${offer.name}`} title="Approve" onClick={() => approveOffer(offer.id)}>
                      <CheckCircle2 size={16} />
                    </button>
                    <button className="miniIconButton" type="button" aria-label={`Review ${offer.name}`} title="Route to review" onClick={() => routeOffer(offer.id)}>
                      <ShieldCheck size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="ledgerPanel" id="ledger-panel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Financial controls</p>
                <h2>Points liability</h2>
              </div>
              <CircleDollarSign size={20} />
            </div>
            <div className="liabilityStack">
              <button
                type="button"
                onClick={() =>
                  setInsight({
                    title: 'Issued points',
                    body: 'Quarter-to-date points issuance is aligned with member revenue and offer controls.'
                  })
                }
              >
                <span>Issued this quarter</span>
                <strong>{currency.format(128400000)}</strong>
              </button>
              <button
                type="button"
                onClick={() =>
                  setInsight({
                    title: 'Redeemed points',
                    body: 'Redemption activity is concentrated in luxury and resort markets this quarter.'
                  })
                }
              >
                <span>Redeemed this quarter</span>
                <strong>{currency.format(96500000)}</strong>
              </button>
              <button
                type="button"
                onClick={() =>
                  setInsight({
                    title: 'Breakage forecast',
                    body: 'Finance model projects 13.8% breakage with no material reserve change today.'
                  })
                }
              >
                <span>Breakage forecast</span>
                <strong>13.8%</strong>
              </button>
            </div>
          </article>

          <article className="servicePanel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Guest recovery</p>
                <h2>Service queue</h2>
              </div>
              <MessageSquareMore size={20} />
            </div>
            <div className="serviceQueue">
              {serviceQueue.map((item) => {
                const Icon = serviceIcon[item.kind];
                return (
                  <button
                    className={item.status === 'Resolved' ? 'resolved' : ''}
                    type="button"
                    key={item.id}
                    onClick={() => resolveServiceCase(item.id)}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    <strong>{item.status === 'Resolved' ? 'Done' : item.age}</strong>
                  </button>
                );
              })}
            </div>
          </article>
        </section>
      </section>

      {isSearchOpen ? (
        <div className="modalBackdrop" role="presentation" onMouseDown={() => setIsSearchOpen(false)}>
          <section className="commandPalette" role="dialog" aria-modal="true" aria-label="Search command center" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modalHeader">
              <div>
                <p className="eyebrow">Enterprise search</p>
                <h2>Find members, hotels, offers, markets</h2>
              </div>
              <button className="iconButton" type="button" aria-label="Close search" onClick={() => setIsSearchOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <label className="searchField">
              <Search size={18} />
              <input autoFocus value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search loyalty operations" />
            </label>
            <div className="commandResults">
              {searchResults.map((result) => (
                <button className="commandResult" type="button" key={`${result.type}-${result.id}`} onClick={() => selectSearchResult(result)}>
                  <span>{result.type}</span>
                  <strong>{result.label}</strong>
                  <small>{result.meta}</small>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {isOfferModalOpen ? (
        <div className="modalBackdrop" role="presentation" onMouseDown={() => setIsOfferModalOpen(false)}>
          <section className="offerModal" role="dialog" aria-modal="true" aria-label="Launch offer" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modalHeader">
              <div>
                <p className="eyebrow">Campaign launch</p>
                <h2>Offer governance</h2>
              </div>
              <button className="iconButton" type="button" aria-label="Close offer launch" onClick={() => setIsOfferModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="formGrid">
              <label htmlFor="offer-name">
                Offer name
                <input id="offer-name" value={offerName} onChange={(event) => setOfferName(event.target.value)} />
              </label>
              <label htmlFor="offer-audience">
                Audience
                <select id="offer-audience" value={offerAudience} onChange={(event) => setOfferAudience(event.target.value)}>
                  {['Platinum+', 'Road warrior', 'Urban leisure', 'Ambassador', 'New member'].map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <label htmlFor="offer-market">
                Market
                <select id="offer-market" value={offerMarket} onChange={(event) => setOfferMarket(event.target.value)}>
                  {['Global', 'Americas', 'EMEA', 'APAC', 'Luxury'].map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <label htmlFor="offer-budget">
                Budget
                <input id="offer-budget" inputMode="numeric" value={offerBudget} onChange={(event) => setOfferBudget(event.target.value)} />
              </label>
            </div>
            <div className="modalActions">
              <button className="miniButton" type="button" onClick={() => setIsOfferModalOpen(false)}>
                <X size={16} />
                Cancel
              </button>
              <button className="primaryButton" type="button" onClick={launchOffer}>
                <Send size={16} />
                Submit for approval
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {isNotificationsOpen ? (
        <section className="notificationPanel" aria-label="Notifications">
          <div className="modalHeader">
            <div>
              <p className="eyebrow">Control alerts</p>
              <h2>{unreadCount} unread</h2>
            </div>
            <div className="panelActions">
              <button
                className="miniButton"
                type="button"
                onClick={() => setNotifications((current) => current.map((notification) => ({ ...notification, unread: false })))}
              >
                <Check size={16} />
                Clear
              </button>
              <button className="iconButton" type="button" aria-label="Close notifications" onClick={() => setIsNotificationsOpen(false)}>
                <X size={18} />
              </button>
            </div>
          </div>
          <div className="notificationList">
            {notifications.map((notification) => (
              <button
                className={notification.unread ? `notificationItem unread ${notification.severity}` : `notificationItem ${notification.severity}`}
                type="button"
                key={notification.id}
                onClick={() => {
                  setNotifications((current) =>
                    current.map((candidate) => (candidate.id === notification.id ? { ...candidate, unread: false } : candidate))
                  );
                  setInsight({
                    title: notification.title,
                    body: notification.detail
                  });
                }}
              >
                <strong>{notification.title}</strong>
                <span>{notification.detail}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {isOpsPanelOpen ? (
        <aside className="opsDrawer" aria-label="Platform health">
          <div className="modalHeader">
            <div>
              <p className="eyebrow">Platform</p>
              <h2>Federated operations</h2>
            </div>
            <button className="iconButton" type="button" aria-label="Close platform panel" onClick={() => setIsOpsPanelOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <div className="opsList">
            {[
              ['Gateway', 'GraphQL composition healthy', '3333'],
              ['Members', 'PostgreSQL adapter ready', '3341'],
              ['Stays', 'Kafka producer configured', '3342'],
              ['Rewards', 'Mongo wallet adapter ready', '3343']
            ].map(([service, status, port]) => (
              <button
                type="button"
                key={service}
                onClick={() => {
                  setInsight({
                    title: `${service} service`,
                    body: `${status} on port ${port}.`
                  });
                  pushEvent({
                    type: 'service.checked',
                    label: `${service} service inspected`,
                    market: 'Platform',
                    value: port,
                    tone: 'blue'
                  });
                }}
              >
                <span />
                <strong>{service}</strong>
                <small>{status}</small>
                <em>{port}</em>
              </button>
            ))}
          </div>
        </aside>
      ) : null}

      {toast ? (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
        </div>
      ) : null}
    </main>
  );
}
