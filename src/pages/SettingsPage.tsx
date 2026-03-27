import { Shell, TopBar } from '@/components/Layout/Shell'
import { Card, SectionHeader, Button } from '@/components/ui'
import { resetToSeedData } from '@/services/storageService'
import { WORKFLOW_CONFIGS } from '@/utils/dataUtils'
import { Settings, RefreshCw, Zap, AlertTriangle } from 'lucide-react'

export function SettingsPage() {
  function handleReset() {
    if (!confirm('Reset all data to seed data? This cannot be undone.')) return
    resetToSeedData()
    window.location.reload()
  }

  return (
    <Shell>
      <TopBar
        title="Settings"
        subtitle="Configure workflows, AI, and data"
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-3xl">
        {/* Workflow configs */}
        <div>
          <SectionHeader title="Active Workflows" />
          <div className="grid grid-cols-1 gap-3">
            {WORKFLOW_CONFIGS.map((wf) => (
              <Card key={wf.id} className="flex items-center gap-4">
                <div
                  className="w-3 h-10 rounded-full shrink-0"
                  style={{ background: wf.color }}
                />
                <div className="flex-1">
                  <p className="font-display font-700 text-sm uppercase tracking-wide text-ink-primary">
                    {wf.name}
                  </p>
                  <p className="text-xs font-body text-ink-muted mt-0.5">{wf.description}</p>
                </div>
                <div className="text-[10px] font-mono text-ink-muted text-right space-y-0.5">
                  <p>Default: {wf.defaultPriority}</p>
                </div>
              </Card>
            ))}
          </div>
          <p className="text-xs font-mono text-ink-muted mt-3">
            Full workflow customization available in Pro plan. Contact support to configure custom status labels and team-specific workflows.
          </p>
        </div>

        {/* AI Config */}
        <div>
          <SectionHeader title="AI Intelligence" />
          <Card className="space-y-4">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-signal mt-0.5 shrink-0" />
              <div>
                <p className="font-display font-700 text-sm uppercase tracking-wide text-ink-primary">
                  Claude API Key
                </p>
                <p className="text-xs font-body text-ink-secondary mt-1">
                  Set your Anthropic API key via the <code className="font-mono bg-canvas-base px-1 rounded text-signal">VITE_ANTHROPIC_API_KEY</code> environment variable in your <code className="font-mono bg-canvas-base px-1 rounded text-signal">.env.local</code> file.
                </p>
                <div className={`flex items-center gap-2 mt-2 text-xs font-mono ${import.meta.env.VITE_ANTHROPIC_API_KEY ? 'text-emerald' : 'text-amber'}`}>
                  <span className={`w-2 h-2 rounded-full ${import.meta.env.VITE_ANTHROPIC_API_KEY ? 'bg-emerald animate-pulse' : 'bg-amber'}`} />
                  {import.meta.env.VITE_ANTHROPIC_API_KEY ? 'API key detected · AI features active' : 'API key not set · AI features disabled'}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Storage */}
        <div>
          <SectionHeader title="Data & Storage" />
          <Card className="space-y-3">
            <p className="text-sm font-body text-ink-secondary">
              FAEI uses <span className="text-ink-primary font-medium">localStorage</span> for data persistence in this MVP build. All visit and account data is stored locally in your browser.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={handleReset}
              >
                Reset to Demo Data
              </Button>
            </div>
            <div className="flex items-start gap-2 bg-amber-dim border border-amber/20 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-amber mt-0.5 shrink-0" />
              <p className="text-xs font-body text-ink-secondary">
                For production use, integrate with a backend (Supabase, Firebase, or a REST API). The service layer in <code className="font-mono bg-canvas-base/40 px-1 rounded">src/services/storageService.ts</code> is designed to be swapped out.
              </p>
            </div>
          </Card>
        </div>

        {/* Plan */}
        <div>
          <SectionHeader title="Plan & Monetization" />
          <Card className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { tier: 'Freemium', price: 'Free', features: ['3 users', '50 visits/mo', 'Basic tracking'] },
                { tier: 'Starter', price: '$29/user/mo', features: ['Unlimited visits', 'Basic AI', 'CSV exports'], active: true },
                { tier: 'Pro', price: '$59/user/mo', features: ['Full AI intelligence', 'Custom workflows', 'CRM integrations'] },
              ].map((plan) => (
                <div
                  key={plan.tier}
                  className={`p-3 rounded-xl border ${plan.active ? 'border-signal/40 bg-signal-dim' : 'border-edge bg-canvas-surface'}`}
                >
                  <p className={`font-display font-700 text-sm uppercase tracking-wide ${plan.active ? 'text-signal' : 'text-ink-primary'}`}>
                    {plan.tier}
                    {plan.active && <span className="ml-2 text-[10px] font-mono text-signal bg-signal/20 px-1.5 py-0.5 rounded">Current</span>}
                  </p>
                  <p className="text-xs font-mono text-ink-muted mt-1 mb-2">{plan.price}</p>
                  <ul className="space-y-1">
                    {plan.features.map((f) => (
                      <li key={f} className="text-[11px] font-body text-ink-secondary flex items-center gap-1.5">
                        <span className="text-emerald">✓</span> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* About */}
        <div>
          <SectionHeader title="About FAEI" />
          <Card>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-signal/10 border border-signal/30 flex items-center justify-center">
                <Settings className="w-4 h-4 text-signal" />
              </div>
              <div>
                <p className="font-display font-700 text-sm uppercase tracking-wide text-ink-primary">
                  FAEI v1.0.0
                </p>
                <p className="text-xs font-mono text-ink-muted">Field Activity & Engagement Intelligence</p>
              </div>
            </div>
            <p className="text-xs font-body text-ink-secondary leading-relaxed">
              Cross-industry field visit intelligence platform. Built with React + TypeScript + Vite. AI powered by Anthropic Claude API. Replaces spreadsheet-based visit tracking with ML-driven insights.
            </p>
          </Card>
        </div>
      </div>
    </Shell>
  )
}
