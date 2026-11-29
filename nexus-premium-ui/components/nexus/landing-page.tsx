'use client'

import { ArrowDown, ArrowRight, CalendarDays, MapPin, Orbit, Sparkles, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EclipseOrb } from './eclipse-orb'
import { NexusLogo } from './nexus-logo'

interface LandingPageProps {
  onGetStarted: () => void
  onLogin: () => void
}

export function LandingPage({ onGetStarted, onLogin }: LandingPageProps) {
  return (
    <div className="eclipse-landing min-h-screen overflow-hidden bg-background text-foreground">
      <header className="eclipse-header">
        <div className="eclipse-brand"><NexusLogo size="sm" /><span>PLANS, PERFECTLY ALIGNED</span></div>
        <div className="flex items-center gap-3"><span className="hidden text-[10px] uppercase tracking-[0.24em] text-muted-foreground sm:inline">A better way to get together</span><Button variant="ghost" onClick={onLogin} className="rounded-full px-5">Sign in</Button></div>
      </header>

      <main>
        <section className="eclipse-hero">
          <div className="eclipse-hero-copy">
            <p className="eclipse-kicker"><span className="eclipse-kicker-dot" /> THE NIGHT, IN ORBIT</p>
            <h1>Less planning.<br /><em>More living.</em></h1>
            <p className="eclipse-lede">The best nights don’t happen by accident. Nexus brings your people, free time and the right place into one shared moment.</p>
            <div className="eclipse-actions">
              <Button onClick={onGetStarted} className="h-12 rounded-full bg-primary px-6 text-primary-foreground">Bring everyone together <ArrowRight className="ml-2 h-4 w-4" /></Button>
              <span className="eclipse-action-note">Your next plan starts with one idea.</span>
            </div>
            <div className="eclipse-proofline"><span><Users /> YOUR PEOPLE</span><i /><span><CalendarDays /> THE RIGHT TIME</span><i /><span><MapPin /> SOMEWHERE GOOD</span></div>
          </div>
          <div className="eclipse-hero-art">
            <div className="eclipse-orb-index"><Orbit size={13} /> LIVE IN YOUR ORBIT <span>01 / 03</span></div>
            <EclipseOrb className="eclipse-orb-hero" />
            <div className="eclipse-floating-card"><span className="eclipse-card-pulse" /><div><small>A MOMENT TAKES SHAPE</small><strong>When you’re all free.</strong></div><ArrowDown size={15} /></div>
            <p className="eclipse-art-footnote"><Sparkles size={12} /> Drag the constellation to explore</p>
          </div>
          <div className="eclipse-scroll-mark"><span>SCROLL TO ALIGN</span><div /></div>
        </section>

        <section className="eclipse-manifesto" aria-label="How Nexus helps">
          <div className="eclipse-manifesto-heading"><span>THE GOOD PART</span><h2>Make room for<br /><em>the moment.</em></h2></div>
          <div className="eclipse-steps">
            <article><span>01</span><div className="eclipse-step-icon"><Users /></div><h3>Bring your people</h3><p>Start with your Circle. No more chasing everyone across five different chats.</p></article>
            <article><span>02</span><div className="eclipse-step-icon"><CalendarDays /></div><h3>Find the overlap</h3><p>Shared availability turns “sometime soon” into a moment that works.</p></article>
            <article><span>03</span><div className="eclipse-step-icon"><MapPin /></div><h3>Go somewhere good</h3><p>Discover a place or route that makes getting together feel effortless.</p></article>
          </div>
        </section>
        <footer className="eclipse-footer"><NexusLogo size="sm" /><span>MADE FOR THE PLANS YOU’LL REMEMBER</span><button onClick={onLogin}>Already part of Nexus? <b>Sign in <ArrowRight size={12} /></b></button></footer>
      </main>
    </div>
  )
}
