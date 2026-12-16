'use client'

import { lazy, Suspense, useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Radio } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { CANONICAL_SITE_URL } from '@/lib/auth-context'
import { LandingPage } from './landing-page'
import { AuthScreen } from './auth-screen'
import { OnboardingFlow } from './onboarding-flow'
import { Dashboard } from './dashboard'
import { GroupsScreen } from './groups-screen'
import { GroupDetail } from './group-detail'
import { RunTracker } from './run-tracker'
import type { PlannerResult } from '@/lib/planners/planner-engine'
import { ActivityScreen } from './activity-screen'
import { WorldScreen } from './world-screen'
import { ProfileScreen } from './profile-screen'
import { SocialPeopleScreen } from './social-people-screen'
import { GoldenRing } from './golden-ring'
import { CreateGroupModal } from './create-group-modal'
import { getActivityById } from '@/lib/activities/registry'
import { joinGroupByInvite } from '@/lib/group-service'
import { DevTestPanel } from './dev-test-panel'
import { EXPERIMENTAL_FEATURES } from '@/lib/experimental-features'

const PENDING_INVITE_KEY = 'nexus.pendingInviteCode'
const LiveEventScreen = lazy(() =>
  import('./experimental/live-event-screen').then((module) => ({ default: module.LiveEventScreen })),
)

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}

type Screen =
  | 'resolving'
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'home'
  | 'groups'
  | 'group-detail'
  | 'golden-window'
  | 'activity'
  | 'world'
  | 'profile'
  | 'social'
  | 'run-tracker'
  | 'live-event'
  | 'dev-test'

export function NexusApp() {
  const { session, loading, profile, profileLoading, signOut } = useAuth()
  const [currentScreen, setCurrentScreen] = useState<Screen>('resolving')
  const [selectedGroupId, setSelectedGroupId] = useState<string>('1')
  const [prevGroupScreen, setPrevGroupScreen] = useState<Screen>('home')
  const [onboardingReturnTo, setOnboardingReturnTo] = useState<Screen>('home')
  const [groupDraft, setGroupDraft] = useState<{ activityId?: string } | null>(null)
  const [groupsVersion, setGroupsVersion] = useState(0)
  const [activeRunPlan, setActiveRunPlan] = useState<PlannerResult | null>(null)
  const initializedRef = useRef(false)

  // Vercel is the canonical production deployment. If an old deployment host
  // is ever reached (including after an auth flow), immediately return to Vercel.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const host = window.location.hostname
    const isOldVercelHost = host.endsWith('.vercel.app') || host === 'vercel.app'
    const isCanonicalHost = host === new URL(CANONICAL_SITE_URL).hostname
    if (isOldVercelHost && !isCanonicalHost) {
      window.location.replace(`${CANONICAL_SITE_URL}${window.location.pathname}${window.location.search}${window.location.hash}`)
    }
  }, [])

  useEffect(() => {
    if (loading) return
    if (initializedRef.current) return
    initializedRef.current = true
    if (!session) setCurrentScreen('landing')
  }, [loading, session])

  useEffect(() => {
    if (!initializedRef.current) return
    if (currentScreen !== 'resolving') return
    if (!session) return
    if (profileLoading) return
    const next = profile?.onboarding_completed ? 'home' : 'onboarding'
    setCurrentScreen(next)
  }, [currentScreen, session, profileLoading, profile])

  useEffect(() => {
    if (!session) return
    let pending: string | null = null
    try { pending = localStorage.getItem(PENDING_INVITE_KEY) } catch { return }
    if (!pending) return
    try {
      localStorage.removeItem(PENDING_INVITE_KEY)
    } catch {
      // The invite is already read; private browsing may reject storage cleanup.
    }
    joinGroupByInvite(pending).then(({ groupId, errorMessage }) => {
      if (groupId) {
        toast.success('Joined group')
        setGroupsVersion((v) => v + 1)
      } else if (errorMessage) toast.error(errorMessage)
    })
  }, [session])

  const handleGroupClick = (groupId: string, from: Screen = 'home') => {
    setSelectedGroupId(groupId)
    setPrevGroupScreen(from)
    setCurrentScreen('group-detail')
  }

  const handleNavigate = (screen: string) => {
    if (screen === 'onboarding' && currentScreen !== 'resolving' && currentScreen !== 'landing') {
      setOnboardingReturnTo(currentScreen)
    }
    setCurrentScreen(screen as Screen)
  }

  const handleCreateGroup = (activityId?: string) => setGroupDraft({ activityId })
  const handleGroupCreated = () => setGroupsVersion((v) => v + 1)
  const handleGroupRemoved = () => {
    setSelectedGroupId('1')
    setActiveRunPlan(null)
    setGroupsVersion((v) => v + 1)
    setCurrentScreen('groups')
  }

  const handleLogout = async () => {
    await signOut()
    setCurrentScreen('landing')
  }

  const isEditingPreferences = currentScreen === 'onboarding' && Boolean(profile?.onboarding_completed)

  const handleOnboardingComplete = () => {
    if (isEditingPreferences) {
      setCurrentScreen(onboardingReturnTo)
      return
    }
    setCurrentScreen(session ? 'home' : 'auth')
  }

  const handleOnboardingBack = () => {
    if (isEditingPreferences) {
      setCurrentScreen(onboardingReturnTo)
      return
    }
    setCurrentScreen(session ? 'home' : 'landing')
  }

  if (currentScreen === 'resolving') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <GoldenRing size="md" intensity="subtle" />
          <p className="text-muted-foreground text-xs tracking-widest animate-pulse">NEXUS</p>
        </div>
      </div>
    )
  }

  if (currentScreen === 'landing') {
    return <LandingPage onGetStarted={() => setCurrentScreen('onboarding')} onLogin={() => setCurrentScreen('auth')} />
  }

  if (currentScreen === 'auth') {
    return <AuthScreen onBack={() => setCurrentScreen('landing')} onSuccess={() => setCurrentScreen('resolving')} />
  }

  if (currentScreen === 'onboarding') {
    return <OnboardingFlow editMode={isEditingPreferences} onComplete={handleOnboardingComplete} onBack={handleOnboardingBack} />
  }

  let screenContent: React.ReactNode
  switch (currentScreen) {
    case 'home':
      screenContent = (
        <>
          <Dashboard key={`dashboard-${groupsVersion}`} onGroupClick={(id) => handleGroupClick(id, 'home')} onNavigate={handleNavigate} onCreateGroup={handleCreateGroup} />
          {groupDraft && <CreateGroupModal
            open
            initialActivity={groupDraft.activityId ? getActivityById(groupDraft.activityId) : undefined}
            onOpenChange={(open) => { if (!open) setGroupDraft(null) }}
            onCreated={handleGroupCreated}
          />}
        </>
      )
      break
    case 'groups':
      screenContent = (
        <>
          <GroupsScreen key={`groups-${groupsVersion}`} onGroupClick={(id) => handleGroupClick(id, 'groups')} onNavigate={handleNavigate} onCreateGroup={handleCreateGroup} />
          {groupDraft && <CreateGroupModal
            open
            initialActivity={groupDraft.activityId ? getActivityById(groupDraft.activityId) : undefined}
            onOpenChange={(open) => { if (!open) setGroupDraft(null) }}
            onCreated={handleGroupCreated}
          />}
        </>
      )
      break
    case 'group-detail':
      screenContent = (
        <div className="relative min-h-screen">
          <GroupDetail groupId={selectedGroupId} onBack={() => setCurrentScreen(prevGroupScreen)} onViewGoldenWindow={() => setCurrentScreen('golden-window')} onNavigate={handleNavigate} onGroupDeleted={handleGroupRemoved} onStartRun={(plan) => { setActiveRunPlan(plan); setCurrentScreen('run-tracker') }} />
          {EXPERIMENTAL_FEATURES.liveLocation && isUuid(selectedGroupId) && (
            <button type="button" onClick={() => setCurrentScreen('live-event')} aria-label="Open live meetup" className="fixed bottom-24 right-4 z-30 flex items-center gap-2 rounded-full border border-primary/30 bg-background/95 px-4 py-3 text-sm font-semibold text-primary shadow-[0_0_28px_rgba(201,160,48,0.18)] backdrop-blur-xl transition active:scale-95">
              <Radio className="h-4 w-4" />Live meetup
            </button>
          )}
        </div>
      )
      break
    case 'live-event':
      screenContent = EXPERIMENTAL_FEATURES.liveLocation && isUuid(selectedGroupId) ? (
        <Suspense fallback={<div className="min-h-screen bg-background" aria-label="Loading live meetup" />}>
          <LiveEventScreen groupId={selectedGroupId} onBack={() => setCurrentScreen('group-detail')} />
        </Suspense>
      ) : null
      break
    case 'run-tracker':
      screenContent = activeRunPlan ? <RunTracker plan={activeRunPlan} onBack={() => setCurrentScreen('group-detail')} /> : null
      break
    case 'golden-window':
      // Keep this route on the recovered Circle experience so the reveal is
      // always calculated from member-submitted availability by the API.
      screenContent = <GroupDetail groupId={selectedGroupId} onBack={() => setCurrentScreen('group-detail')} onViewGoldenWindow={() => undefined} onNavigate={handleNavigate} onGroupDeleted={handleGroupRemoved} />
      break
    case 'activity':
      screenContent = <ActivityScreen onBack={() => setCurrentScreen('home')} onNavigate={handleNavigate} />
      break
    case 'world':
      screenContent = <WorldScreen onNavigate={handleNavigate} />
      break
    case 'profile':
      screenContent = <ProfileScreen onBack={() => setCurrentScreen('home')} onNavigate={handleNavigate} onLogout={handleLogout} />
      break
    case 'social':
      screenContent = <SocialPeopleScreen onNavigate={handleNavigate} />
      break
    case 'dev-test':
      screenContent = process.env.NEXT_PUBLIC_DEV_TOOLS === 'true' ? <DevTestPanel onBack={() => setCurrentScreen('groups')} /> : null
      break
    default:
      screenContent = <LandingPage onGetStarted={() => setCurrentScreen('onboarding')} onLogin={() => setCurrentScreen('auth')} />
  }

  return <>{screenContent}</>
}
