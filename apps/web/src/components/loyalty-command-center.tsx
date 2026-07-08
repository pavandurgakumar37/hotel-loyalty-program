'use client';

import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import {
  Activity,
  BadgeCheck,
  Bell,
  Building2,
  CalendarClock,
  ChevronDown,
  CircleDollarSign,
  Crown,
  Database,
  Gift,
  Hotel,
  LineChart,
  Menu,
  MessageSquareMore,
  Plane,
  RadioTower,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  WalletCards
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

const offerStack = [
  { name: 'Double elite nights', segment: 'Road warrior', lift: '+18%', budget: '$4.2M', status: 'Live' },
  { name: 'Suite night accelerator', segment: 'Platinum+', lift: '+11%', budget: '$1.1M', status: 'Review' },
  { name: 'Dining earn boost', segment: 'Urban leisure', lift: '+9%', budget: '$860K', status: 'Live' }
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
  { label: 'Command', icon: Activity, active: true },
  { label: 'Members', icon: Users, active: false },
  { label: 'Properties', icon: Hotel, active: false },
  { label: 'Offers', icon: Gift, active: false },
  { label: 'Ledger', icon: Database, active: false },
  { label: 'Revenue', icon: LineChart, active: false }
];

const tierColor: Record<LoyaltyTier, string> = {
  Member: '#64748b',
  Silver: '#8c9aa9',
  Gold: '#b88914',
  Platinum: '#587085',
  Titanium: '#4f5665',
  Ambassador: '#7f1d1d'
};

export function LoyaltyCommandCenter() {
  const [selectedMemberId, setSelectedMemberId] = useState(demoMembers[0].id);
  const [events, setEvents] = useState<LiveEvent[]>(initialEvents);
  const [isConnected, setIsConnected] = useState(false);

  const member = useMemo(
    () => demoMembers.find((candidate) => candidate.id === selectedMemberId) ?? demoMembers[0],
    [selectedMemberId]
  );

  const progress = useMemo(() => {
    const tierBase = tierThresholds[member.tier];
    const nextTier = tierThresholds[member.nextTier];
    const range = Math.max(nextTier - tierBase, 1);
    return Math.min(100, Math.round(((member.annualNights - tierBase) / range) * 100));
  }, [member]);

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
          id: `${event.id}_${Date.now()}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...current
      ].slice(0, 6));
    }, 9000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="loyaltyShell">
      <aside className="sidebar" aria-label="Primary">
        <div className="brandMark">
          <Crown size={24} />
        </div>
        <nav className="navStack">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button className={item.active ? 'navButton active' : 'navButton'} key={item.label} aria-label={item.label}>
                <Icon size={20} />
              </button>
            );
          })}
        </nav>
        <button className="navButton" aria-label="Open menu">
          <Menu size={20} />
        </button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Aurum Rewards</p>
            <h1>Loyalty command center</h1>
          </div>
          <div className="topbarActions">
            <div className={isConnected ? 'livePill connected' : 'livePill'}>
              <RadioTower size={16} />
              <span>{isConnected ? 'Kafka live' : 'Local stream'}</span>
            </div>
            <button className="iconButton" aria-label="Search members">
              <Search size={18} />
            </button>
            <button className="iconButton" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <button className="primaryButton">
              <Sparkles size={18} />
              Launch offer
            </button>
          </div>
        </header>

        <section className="metricGrid" aria-label="Portfolio metrics">
          {metrics.map((metric) => (
            <article className="metricCard" key={metric.label}>
              <span className={`sentiment ${metric.sentiment}`} />
              <p>{metric.label}</p>
              <strong>{metric.value}</strong>
              <small>{metric.trend}</small>
            </article>
          ))}
        </section>

        <section className="dashboardGrid">
          <article className="memberPanel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Member 360</p>
                <h2>{member.fullName}</h2>
              </div>
              <label className="selectShell">
                <select value={selectedMemberId} onChange={(event) => setSelectedMemberId(event.target.value)}>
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
              <div className="tierBadge" style={{ '--tier-color': tierColor[member.tier] } as React.CSSProperties}>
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
              <div>
                <CalendarClock size={18} />
                <span>{member.lifetimeNights}</span>
                <small>Lifetime nights</small>
              </div>
              <div>
                <WalletCards size={18} />
                <span>14</span>
                <small>Open benefits</small>
              </div>
              <div>
                <Plane size={18} />
                <span>{member.preferredMarkets[0]}</span>
                <small>Top market</small>
              </div>
            </div>
          </article>

          <article className="revenuePanel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Stay velocity</p>
                <h2>Elite qualification</h2>
              </div>
              <button className="iconButton" aria-label="Filter stay velocity">
                <SlidersHorizontal size={18} />
              </button>
            </div>
            <div className="barChart" aria-label="Monthly elite-night activity">
              {stayBars.map((height, index) => (
                <span key={`${height}-${index}`} style={{ height: `${height}%` }} />
              ))}
            </div>
            <div className="chartFooter">
              <span>Jan</span>
              <span>Jun</span>
              <span>Dec</span>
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
                <div className="eventRow" key={event.id}>
                  <span className={`eventDot ${event.tone}`} />
                  <div>
                    <strong>{event.label}</strong>
                    <small>{event.type} · {event.market} · {event.time}</small>
                  </div>
                  <em>{event.value}</em>
                </div>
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
                <div className="tableRow" key={row.market}>
                  <strong>{row.market}</strong>
                  <span>{row.members}</span>
                  <span>{row.adr}</span>
                  <span className={`risk risk${row.risk}`}>{row.risk}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="propertyPanel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">High-value properties</p>
                <h2>Member demand</h2>
              </div>
              <TrendingUp size={20} />
            </div>
            <div className="propertyStrip">
              {demoProperties.map((property) => (
                <figure className="propertyTile" key={property.code}>
                  <img src={property.imageUrl} alt={property.name} />
                  <figcaption>
                    <strong>{property.name}</strong>
                    <span>{property.brand} · {property.market}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </article>

          <article className="offerPanel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Offer governance</p>
                <h2>Campaign controls</h2>
              </div>
              <ShieldCheck size={20} />
            </div>
            <div className="offerList">
              {offerStack.map((offer) => (
                <div className="offerRow" key={offer.name}>
                  <div>
                    <strong>{offer.name}</strong>
                    <small>{offer.segment}</small>
                  </div>
                  <span>{offer.lift}</span>
                  <span>{offer.budget}</span>
                  <em>{offer.status}</em>
                </div>
              ))}
            </div>
          </article>

          <article className="ledgerPanel">
            <div className="panelHeader">
              <div>
                <p className="eyebrow">Financial controls</p>
                <h2>Points liability</h2>
              </div>
              <CircleDollarSign size={20} />
            </div>
            <div className="liabilityStack">
              <div>
                <span>Issued this quarter</span>
                <strong>{currency.format(128400000)}</strong>
              </div>
              <div>
                <span>Redeemed this quarter</span>
                <strong>{currency.format(96500000)}</strong>
              </div>
              <div>
                <span>Breakage forecast</span>
                <strong>13.8%</strong>
              </div>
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
              <div>
                <BadgeCheck size={18} />
                <span>Platinum missing stay matched</span>
                <strong>2m</strong>
              </div>
              <div>
                <Gift size={18} />
                <span>Certificate extension approved</span>
                <strong>7m</strong>
              </div>
              <div>
                <Hotel size={18} />
                <span>Upgrade exception routed</span>
                <strong>14m</strong>
              </div>
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
