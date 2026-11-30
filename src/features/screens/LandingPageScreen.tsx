'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarRange,
  CheckCircle2,
  Menu,
  Mic,
  Package,
  ReceiptText,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import { OliVagaiLockup } from '../../components/ui/OliVagaiLogo';
import {
  HeroShopIllustration,
  ProblemCreditIllustration,
  ProblemSalesIllustration,
  ProblemStockIllustration,
} from '../../components/ui/ShopIllustrations';
import { Button, buttonClasses, Card } from '../../components/ui/Primitives';

const PREVIEW_EXAMPLES = [
  {
    id: 'rice',
    spokenEn: '"Add 5 packets of rice to stock."',
    spokenTa: '"அரிசி ஸ்டாக்கில் 5 பாக்கெட் சேர்க்கவும்."',
    replyEn: 'Added 5 packets of Ponni Boiled Rice (5kg) to stock. Updated count: 33 packets.',
    replyTa: 'பொன்னி அரிசி (5 கிலோ) 5 பாக்கெட்டுகள் ஸ்டாக்கில் சேர்க்கப்பட்டன. புதிய இருப்பு: 33.',
    metricEn: 'Inventory Updated',
    metricTa: 'சரக்கு புதுப்பிக்கப்பட்டது',
    badge: '+5 Ponni Rice',
  },
  {
    id: 'sales',
    spokenEn: '"What were today\'s sales?"',
    spokenTa: '"இன்று எவ்வளவு விற்பனை ஆனது?"',
    replyEn: 'Today’s sales total ₹1,460 across 3 recorded bills (UPI, Cash & Credit).',
    replyTa: 'இன்று 3 பரிவர்த்தனைகளில் மொத்த விற்பனை ₹1,460 ஆகும்.',
    metricEn: 'Live Revenue Summary',
    metricTa: 'நேரடி விற்பனை விவரம்',
    badge: '₹1,460 Today',
  },
  {
    id: 'credit',
    spokenEn: '"Show customers with pending credit."',
    spokenTa: '"கடன் நிலுவையில் உள்ள வாடிக்கையாளர்களைக் காட்டு."',
    replyEn: '4 regular households have pending credit: Karthik (₹1,450), Ravi Kumar (₹650), Lakshmi (₹420), Anitha (₹380).',
    replyTa: '4 வாடிக்கையாளர்களுக்கு கடன் நிலுவை உள்ளது: கார்த்திக் (₹1,450), ரவி குமார் (₹650), லட்சுமி (₹420), அனிதா (₹380).',
    metricEn: 'Khata Ledger Ready',
    metricTa: 'கடன் கணக்கு தயார்',
    badge: '4 Pending',
  },
];

export const LandingPageScreen: React.FC = () => {
  const { language, setLanguage } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreviewId, setActivePreviewId] = useState<string>('rice');

  const isTa = language === 'ta';
  const activePreview =
    PREVIEW_EXAMPLES.find((p) => p.id === activePreviewId) ?? PREVIEW_EXAMPLES[0];

  return (
    <div id="home" className={`min-h-screen bg-[#F5EFE3] text-[#263B35] ${isTa ? 'font-tamil-ui' : ''}`}>
      {/* Section 1: Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#F5EFE3]/95 backdrop-blur-sm border-b border-[#263B35]/12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 flex items-center justify-between gap-6">
          <Link href="/" className="shrink-0" aria-label="OliVagai Home">
            <OliVagaiLockup variant="ivory" emblemSize={40} />
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#343A36]"
          >
            <a
              href="#home"
              className="hover:text-[#263B35] hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t(language, 'navHome')}
            </a>
            <a
              href="#features"
              className="hover:text-[#263B35] hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t(language, 'navFeatures')}
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#263B35] hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t(language, 'navHowItWorks')}
            </a>
            <a
              href="#about"
              className="hover:text-[#263B35] hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t(language, 'navAbout')}
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <div
              className="inline-flex items-center p-0.5 rounded-md bg-[#FAF7F0] border border-[#263B35]/16"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'en' ? 'bg-[#263B35] text-[#F5EFE3]' : 'text-[#343A36]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ta')}
                className={`px-2.5 py-1 text-xs font-tamil font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'ta' ? 'bg-[#263B35] text-[#F5EFE3]' : 'text-[#343A36]'
                }`}
              >
                தமிழ்
              </button>
            </div>

            <Link
              href="/login"
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              {t(language, 'navLogin')}
            </Link>
            <Link
              href="/login"
              className={buttonClasses({ variant: 'primary', size: 'sm' })}
            >
              {t(language, 'navGetStarted')}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="md:hidden p-2 rounded-md border border-[#263B35]/20 bg-[#FAF7F0] text-[#263B35] cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#263B35]/12 bg-[#FAF7F0] px-5 py-4 space-y-4">
            <nav className="flex flex-col gap-3 text-sm font-medium text-[#263B35]">
              <a href="#home" onClick={() => setMobileMenuOpen(false)}>
                {t(language, 'navHome')}
              </a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)}>
                {t(language, 'navFeatures')}
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
                {t(language, 'navHowItWorks')}
              </a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>
                {t(language, 'navAbout')}
              </a>
            </nav>

            <div className="pt-3 border-t border-[#263B35]/12 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#263B35]/20 bg-[#F5EFE3] cursor-pointer"
              >
                {language === 'en' ? 'தமிழ்' : 'English'}
              </button>
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className={buttonClasses({ variant: 'outline', size: 'sm' })}
                >
                  {t(language, 'navLogin')}
                </Link>
                <Link
                  href="/login"
                  className={buttonClasses({ variant: 'primary', size: 'sm' })}
                >
                  {t(language, 'navGetStarted')}
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Section 2: Hero */}
        <section className="py-12 sm:py-16 lg:py-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 xl:col-span-7 space-y-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#2AAA8A] font-semibold">
                  {t(language, 'heroEyebrow')}
                </p>

                <h1
                  className="font-serif text-4xl sm:text-5xl lg:text-[58px] xl:text-[64px] font-semibold text-[#263B35] leading-[1.08] tracking-[-0.02em]"
                  style={{ textWrap: 'balance' }}
                >
                  {t(language, 'heroHeadline')}
                </h1>

                <p className="text-base sm:text-lg text-[#343A36]/90 leading-relaxed max-w-xl">
                  {t(language, 'heroSub')}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    href="/login"
                    className={buttonClasses({ variant: 'primary', size: 'lg' })}
                  >
                    <span>{t(language, 'heroPrimaryCta')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#features"
                    className={buttonClasses({ variant: 'outline', size: 'lg' })}
                  >
                    <span>{t(language, 'heroSecondaryCta')}</span>
                  </a>
                </div>

                <p className="text-xs text-[#343A36]/75 pt-2 flex items-center gap-2">
                  <span className="w-5 h-px bg-[#FCCF7B]" aria-hidden="true" />
                  <span>{t(language, 'heroTrust')}</span>
                </p>
              </div>

              <div className="lg:col-span-6 xl:col-span-5">
                <HeroShopIllustration className="max-w-[540px] mx-auto" />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: The Problem */}
        <section id="about" className="py-16 lg:py-24 border-t border-[#263B35]/12 bg-[#FAF7F0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs uppercase tracking-[0.18em] text-[#343A36]/65 font-semibold mb-2.5">
                {t(language, 'problemEyebrow')}
              </p>
              <h2
                className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#263B35] leading-[1.14]"
                style={{ textWrap: 'balance' }}
              >
                {t(language, 'problemHeading')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <Card className="p-6 bg-[#F5EFE3]">
                <div className="mb-4">
                  <ProblemSalesIllustration />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-2">
                  {t(language, 'problem1Title')}
                </h3>
                <p className="text-sm text-[#343A36]/85 leading-relaxed">
                  {t(language, 'problem1Desc')}
                </p>
              </Card>

              <Card className="p-6 bg-[#F5EFE3]">
                <div className="mb-4">
                  <ProblemCreditIllustration />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-2">
                  {t(language, 'problem2Title')}
                </h3>
                <p className="text-sm text-[#343A36]/85 leading-relaxed">
                  {t(language, 'problem2Desc')}
                </p>
              </Card>

              <Card className="p-6 bg-[#F5EFE3]">
                <div className="mb-4">
                  <ProblemStockIllustration />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-2">
                  {t(language, 'problem3Title')}
                </h3>
                <p className="text-sm text-[#343A36]/85 leading-relaxed">
                  {t(language, 'problem3Desc')}
                </p>
              </Card>

              <Card className="p-6 bg-[#F5EFE3]">
                <div className="mb-4">
                  <ProblemCreditIllustration />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-2">
                  {t(language, 'problem4Title')}
                </h3>
                <p className="text-sm text-[#343A36]/85 leading-relaxed">
                  {t(language, 'problem4Desc')}
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Section 4: The OliVagai Solution */}
        <section className="py-16 lg:py-24 border-t border-[#263B35]/12">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-5">
                <p className="text-xs uppercase tracking-[0.18em] text-[#2AAA8A] font-semibold">
                  {t(language, 'solutionEyebrow')}
                </p>
                <h2
                  className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#263B35] leading-[1.14]"
                  style={{ textWrap: 'balance' }}
                >
                  {t(language, 'solutionHeading')}
                </h2>
                <p className="text-sm sm:text-base text-[#343A36]/90 leading-relaxed">
                  {t(language, 'solutionDesc')}
                </p>

                <div className="space-y-2.5 pt-1">
                  {PREVIEW_EXAMPLES.map((ex) => {
                    const active = ex.id === activePreviewId;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => setActivePreviewId(ex.id)}
                        className={`w-full text-left px-4 py-3 rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#263B35] text-[#F5EFE3] border-[#263B35]'
                            : 'bg-[#FAF7F0] text-[#263B35] border-[#263B35]/16 hover:border-[#2AAA8A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-medium">
                            {isTa ? ex.spokenTa : ex.spokenEn}
                          </span>
                          <span
                            className={`text-[11px] font-mono shrink-0 ${
                              active ? 'text-[#FCCF7B]' : 'text-[#2AAA8A]'
                            }`}
                          >
                            {ex.badge}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-xl border border-[#263B35]/20 bg-[#263B35] text-[#F5EFE3] p-6 sm:p-8 shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F5EFE3]/14">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#FCCF7B]">
                        {t(language, 'shopIdentityFull')}
                      </p>
                      <p className="font-serif text-xl font-semibold mt-0.5">
                        {t(language, 'navVoice')}
                      </p>
                    </div>
                    <Link
                      href="/voice"
                      className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                    >
                      <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t(language, 'tryLiveVoice')}</span>
                    </Link>
                  </div>

                  <div className="py-6 space-y-5">
                    <div className="p-4 rounded-lg bg-[#F5EFE3]/8 border border-[#F5EFE3]/12">
                      <p className="text-[11px] uppercase tracking-wider text-[#81D1EC] mb-1">
                        {isTa ? 'குரல் கட்டளை' : 'Spoken Input'}
                      </p>
                      <p className="text-base font-medium text-[#F5EFE3]">
                        {isTa ? activePreview.spokenTa : activePreview.spokenEn}
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-[#FAF7F0] text-[#263B35]">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-[#2AAA8A]">
                          {isTa ? activePreview.metricTa : activePreview.metricEn}
                        </span>
                        <span className="text-xs font-mono font-semibold text-[#263B35]">
                          {activePreview.badge}
                        </span>
                      </div>
                      <p className="text-sm text-[#343A36] leading-relaxed">
                        {isTa ? activePreview.replyTa : activePreview.replyEn}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F5EFE3]/14 flex items-center justify-between text-xs text-[#F5EFE3]/75">
                    <span>{t(language, 'brandDirection')}</span>
                    <Link
                      href="/roles"
                      className="text-[#FCCF7B] hover:underline inline-flex items-center gap-1 font-medium"
                    >
                      {t(language, 'openFullDashboard')} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Core Features */}
        <section id="features" className="py-16 lg:py-24 border-t border-[#263B35]/12 bg-[#FAF7F0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs uppercase tracking-[0.18em] text-[#2AAA8A] font-semibold mb-2.5">
                {t(language, 'featuresEyebrow')}
              </p>
              <h2
                className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#263B35] leading-[1.14]"
                style={{ textWrap: 'balance' }}
              >
                {t(language, 'featuresHeading')}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: t(language, 'feat1Title'),
                  desc: t(language, 'feat1Desc'),
                  icon: Mic,
                  href: '/voice',
                  accent: 'bg-[#81D1EC]/25 text-[#263B35]',
                },
                {
                  title: t(language, 'feat2Title'),
                  desc: t(language, 'feat2Desc'),
                  icon: Package,
                  href: '/inventory',
                  accent: 'bg-[#2AAA8A]/18 text-[#263B35]',
                },
                {
                  title: t(language, 'feat3Title'),
                  desc: t(language, 'feat3Desc'),
                  icon: BookOpenCheck,
                  href: '/customers',
                  accent: 'bg-[#DCA99A]/32 text-[#263B35]',
                },
                {
                  title: t(language, 'feat4Title'),
                  desc: t(language, 'feat4Desc'),
                  icon: ReceiptText,
                  href: '/transactions',
                  accent: 'bg-[#FCCF7B]/40 text-[#263B35]',
                },
                {
                  title: t(language, 'feat5Title'),
                  desc: t(language, 'feat5Desc'),
                  icon: Sparkles,
                  href: '/intelligence',
                  accent: 'bg-[#B9A8D0]/30 text-[#263B35]',
                },
                {
                  title: t(language, 'feat6Title'),
                  desc: t(language, 'feat6Desc'),
                  icon: CalendarRange,
                  href: '/intelligence',
                  accent: 'bg-[#B9A8D0]/22 text-[#263B35]',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <Link key={feat.title} href={feat.href} className="group">
                    <Card className="p-6 h-full bg-[#F5EFE3] hover:border-[#263B35]/38 transition-colors flex flex-col justify-between">
                      <div>
                        <div className={`w-10 h-10 rounded-md flex items-center justify-center mb-4 ${feat.accent}`}>
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="font-serif text-2xl font-semibold text-[#263B35] group-hover:text-[#2AAA8A] transition-colors mb-2">
                          {feat.title}
                        </h3>
                        <p className="text-sm text-[#343A36]/85 leading-relaxed">{feat.desc}</p>
                      </div>
                      <p className="text-xs font-semibold text-[#263B35] mt-5 inline-flex items-center gap-1">
                        {t(language, 'heroSecondaryCta')} <ArrowRight className="w-3.5 h-3.5" />
                      </p>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 6: How It Works (4-step: Speak, Understand, Organise, Act) */}
        <section id="how-it-works" className="py-16 lg:py-24 border-t border-[#263B35]/12">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs uppercase tracking-[0.18em] text-[#2AAA8A] font-semibold mb-2.5">
                {t(language, 'howEyebrow')}
              </p>
              <h2
                className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#263B35] leading-[1.14]"
                style={{ textWrap: 'balance' }}
              >
                {t(language, 'howHeading')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { step: '01', title: t(language, 'how1Title'), desc: t(language, 'how1Desc'), icon: Mic },
                { step: '02', title: t(language, 'how2Title'), desc: t(language, 'how2Desc'), icon: Sparkles },
                { step: '03', title: t(language, 'how3Title'), desc: t(language, 'how3Desc'), icon: BookOpenCheck },
                { step: '04', title: t(language, 'how4Title'), desc: t(language, 'how4Desc'), icon: CheckCircle2 },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.step} className="p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-serif text-3xl font-semibold text-[#2AAA8A]">
                          {item.step}
                        </span>
                        <div className="w-9 h-9 rounded-md bg-[#F5EFE3] border border-[#263B35]/15 flex items-center justify-center text-[#263B35]">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                      </div>
                      <h3 className="font-serif text-2xl font-semibold text-[#263B35] mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#343A36]/85 leading-relaxed">{item.desc}</p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 7: Closing CTA */}
        <section className="py-16 lg:py-20 px-5 sm:px-8">
          <div className="max-w-7xl mx-auto rounded-xl bg-[#263B35] text-[#F5EFE3] border border-[#FCCF7B]/35 px-8 py-14 sm:px-14 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#FCCF7B] mb-3">
              OliVagai · ஒலிவகை
            </p>
            <h2
              className="font-serif text-3xl sm:text-5xl font-semibold text-[#F5EFE3] leading-[1.12] max-w-2xl mx-auto mb-7"
              style={{ textWrap: 'balance' }}
            >
              {t(language, 'finalCtaHeading')}
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/login"
                className={buttonClasses({ variant: 'secondary', size: 'lg' })}
              >
                <span>{t(language, 'finalCtaPrimary')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/roles"
                className={buttonClasses({
                  variant: 'outline',
                  size: 'lg',
                  className: 'bg-transparent text-[#F5EFE3] border-[#F5EFE3]/35 hover:bg-[#F5EFE3]/10',
                })}
              >
                <span>{t(language, 'finalCtaSecondary')}</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Section 8: Footer */}
      <footer className="border-t border-[#263B35]/14 bg-[#FAF7F0] py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start pb-8 border-b border-[#263B35]/12">
            <div className="md:col-span-5 space-y-3">
              <OliVagaiLockup variant="ivory" emblemSize={38} />
              <p className="text-sm text-[#343A36]/85 max-w-sm leading-relaxed">
                {t(language, 'footerDesc')}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <p className="text-xs uppercase tracking-wider font-semibold text-[#343A36]/65 mb-2">
                {t(language, 'navFeatures')}
              </p>
              <div className="flex flex-col gap-1.5 text-[#263B35]">
                <a href="#home" className="hover:underline">{t(language, 'navHome')}</a>
                <a href="#features" className="hover:underline">{t(language, 'navFeatures')}</a>
                <a href="#how-it-works" className="hover:underline">{t(language, 'navHowItWorks')}</a>
                <a href="#about" className="hover:underline">{t(language, 'navAbout')}</a>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm">
              <p className="text-xs uppercase tracking-wider font-semibold text-[#343A36]/65 mb-2">
                {t(language, 'navGetStarted')}
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[#263B35]">
                <Link href="/login" className="hover:underline">{t(language, 'navLogin')}</Link>
                <Link href="/signup" className="hover:underline">{t(language, 'createAccountLink')}</Link>
                <Link href="/roles" className="hover:underline">{t(language, 'finalCtaSecondary')}</Link>
                <Link href="/dashboard" className="hover:underline">{t(language, 'navDashboard')}</Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#343A36]/75">
            <span>{t(language, 'copyrightText')}</span>
            <span>{t(language, 'heroTrust')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
