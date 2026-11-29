'use client'

import { ArrowRight, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CinematicEclipse } from './cinematic-eclipse'
import { NexusLogo } from './nexus-logo'

interface LandingPageProps {
  onGetStarted: () => void
  onLogin: () => void
}

export function LandingPage({ onGetStarted, onLogin }: LandingPageProps) {
  return (
    <div className="eclipse-landing eclipse-opening">
      <header className="eclipse-header eclipse-opening-header">
        <NexusLogo size="sm" className="eclipse-opening-brand" />
        <p className="eclipse-opening-tagline">PLANS, PERFECTLY ALIGNED.</p>
        <button className="eclipse-sign-in" onClick={onLogin}>Sign in <ArrowRight aria-hidden="true" /></button>
      </header>

      <main className="eclipse-opening-main">
        <section className="eclipse-opening-copy" aria-labelledby="eclipse-opening-title">
          <p className="eclipse-opening-eyebrow"><span aria-hidden="true" /> YOUR PEOPLE. YOUR TIME. YOUR NEXT PLAN.</p>
          <h1 id="eclipse-opening-title">Plans,<br />perfectly <span>aligned.</span></h1>
          <p className="eclipse-opening-description">See when your people are free. Find somewhere good. Make it happen.</p>
          <Button onClick={onGetStarted} className="eclipse-opening-cta">
            Find your Golden Window <ArrowRight aria-hidden="true" />
          </Button>
        </section>

        <div className="eclipse-opening-visual" aria-label="Interactive eclipse illustration">
          <CinematicEclipse />
          <div className="eclipse-opening-caption"><span>WHEN EVERYTHING LINES UP</span><i aria-hidden="true" /><span>ONE SHARED MOMENT</span></div>
        </div>

        <div className="eclipse-opening-footer" aria-label="Nexus planning steps">
          <span>YOUR CIRCLE</span><i aria-hidden="true" /><span>GOLDEN WINDOW</span><i aria-hidden="true" /><span>THE RIGHT PLACE</span>
          <button onClick={onGetStarted}>Start with your people <ChevronDown aria-hidden="true" /></button>
        </div>
      </main>
    </div>
  )
}
