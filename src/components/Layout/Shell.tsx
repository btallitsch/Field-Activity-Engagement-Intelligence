import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  MapPin,
  Users,
  Brain,
  BarChart3,
  Settings,
  Zap,
  ChevronRight,
} from 'lucide-react'

const NAV = [
  { to: '/', label: 'Command Center', icon: LayoutDashboard, exact: true },
  { to: '/visits', label: 'Visit Pipeline', icon: MapPin },
  { to: '/accounts', label: 'Accounts', icon: Users },
  { to: '/intelligence', label: 'AI Intelligence', icon: Brain },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const location = useLocation()

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-canvas-surface border-r border-edge h-screen sticky top-0 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-edge">
        <div className="w-8 h-8 rounded-lg bg-signal/10 border border-signal/30 flex items-center justify-center animate-glow-pulse">
          <Zap className="w-4 h-4 text-signal" strokeWidth={2.5} />
        </div>
        <div>
          <span className="font-display font-800 text-[17px] tracking-widest text-ink-primary uppercase">
            FAEI
          </span>
          <p className="text-[9px] font-mono text-ink-muted tracking-widest uppercase leading-none mt-0.5">
            Field Intelligence
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? location.pathname === to : location.pathname.startsWith(to)
          return (
            <NavLink
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-body font-medium transition-all duration-150 group ${
                active
                  ? 'bg-signal/10 text-signal border border-signal/20'
                  : 'text-ink-secondary hover:text-ink-primary hover:bg-canvas-elevated border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-signal' : 'text-ink-muted group-hover:text-ink-secondary'}`} strokeWidth={active ? 2.5 : 2} />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3 h-3 text-signal/50" />}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-edge">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg">
          <div className="w-7 h-7 rounded-full bg-signal/20 flex items-center justify-center">
            <span className="text-[10px] font-display font-700 text-signal">JD</span>
          </div>
          <div>
            <p className="text-xs font-body font-medium text-ink-primary leading-none">Jordan Dale</p>
            <p className="text-[10px] font-mono text-ink-muted mt-0.5">Senior Field Rep</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

interface TopBarProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export function TopBar({ title, subtitle, actions }: TopBarProps) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-edge bg-canvas-surface/80 backdrop-blur sticky top-0 z-10">
      <div>
        <h1 className="font-display font-700 text-xl tracking-wide text-ink-primary uppercase">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs font-mono text-ink-muted mt-0.5 tracking-wider">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  )
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-canvas-base">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">{children}</div>
    </div>
  )
}
