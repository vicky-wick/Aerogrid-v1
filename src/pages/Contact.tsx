import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ArrowUpRight, CheckCircle2, Linkedin, Globe, MapPin, Mail, Phone, TrendingUp, Check } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { EMAIL, PHONE, TEL, ADDRESS, LINKEDIN, INVESTOR_FORM_URL } from '../lib/contact'

const TOPICS = ['Business enquiry', 'Partnership', 'Infrastructure deployment', 'Technology collaboration', 'Defence & government', 'Investment']

export default function Contact() {
  const [topic, setTopic] = useState(TOPICS[0])
  const [sent, setSent] = useState(false)
  const [invest, setInvest] = useState(false)

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let’s build the infrastructure for the next era of flight."
        text="Fleet operators, infrastructure owners, defence agencies and technology partners — we’d love to hear from you."
      />
      <section className="bg-bg py-14 md:py-28">
        <div className="container-x grid gap-8 md:gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-3">
            <InfoCard icon={Mail} label="Email" href={`mailto:${EMAIL}`}>{EMAIL}</InfoCard>
            <InfoCard icon={Phone} label="Phone" href={TEL}>{PHONE}</InfoCard>
            <InfoCard icon={MapPin} label="Headquarters">{ADDRESS}</InfoCard>
            <div className="grid grid-cols-2 gap-3">
              <InfoCard icon={Globe} label="Website" href="https://aerogridtech.com/" external>aerogridtech.com</InfoCard>
              <InfoCard icon={Linkedin} label="LinkedIn" href={LINKEDIN} external>Follow us</InfoCard>
            </div>
          </div>

          <div id="enquiry" className="card scroll-mt-28 p-5 md:p-9">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex min-h-[440px] flex-col items-center justify-center text-center">
                  <CheckCircle2 size={44} strokeWidth={1.5} className="text-brand" />
                  <h2 className="mt-5 text-2xl font-semibold tracking-tight">Almost there</h2>
                  <p className="mt-2 max-w-sm text-[15px] text-body">
                    Your mail app should open with the message ready — just press send. If it didn’t, email{' '}
                    <a href={`mailto:${EMAIL}`} className="text-brand hover:underline">{EMAIL}</a> or call{' '}
                    <a href={TEL} className="text-brand hover:underline">{PHONE}</a>.
                  </p>
                  <button onClick={() => setSent(false)} className="mt-6 text-sm font-medium text-brand">Send another message</button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  exit={{ opacity: 0 }}
                  onSubmit={(e) => {
                    e.preventDefault()
                    // No backend yet: open the visitor's mail app with the enquiry pre-filled.
                    const f = new FormData(e.currentTarget)
                    const body = [`Topic: ${topic}`, `Interested in investing: ${invest ? 'Yes' : 'No'}`, `Name: ${f.get('name') ?? ''}`, `Organisation: ${f.get('org') ?? ''}`, `Email: ${f.get('email') ?? ''}`, '', String(f.get('msg') ?? '')].join('\n')
                    if (invest && INVESTOR_FORM_URL) window.open(INVESTOR_FORM_URL, '_blank', 'noopener')
                    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`[${topic}] Website enquiry`)}&body=${encodeURIComponent(body)}`
                    setSent(true)
                  }}
                  className="space-y-5"
                >
                  <div>
                    <div className="mb-3 text-sm font-medium">I’m interested in</div>
                    <div className="flex flex-wrap gap-2">
                      {TOPICS.map((t) => (
                        <button type="button" key={t} onClick={() => setTopic(t)} className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${topic === t ? 'border-focus bg-brand-tint text-fg' : 'border-line text-body hover:text-fg'}`}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Full name" name="name" required />
                    <Field label="Organisation" name="org" />
                  </div>
                  <Field label="Work email" name="email" type="email" required />
                  <Field label="Message" name="msg" textarea required />
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-bg p-3.5 ring-1 ring-line transition hover:ring-fg/20">
                    <input type="checkbox" name="invest" checked={invest} onChange={(e) => setInvest(e.target.checked)} className="peer sr-only" />
                    <span className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] ring-1 transition peer-focus-visible:ring-2 peer-focus-visible:ring-focus ${invest ? 'bg-fg text-lime ring-fg' : 'bg-bg ring-[#c9cdd3]'}`}>
                      {invest && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="text-sm leading-snug">
                      <span className="font-medium">I’m interested in investing in AeroGrid</span>
                      <span className="block text-xs text-muted">{INVESTOR_FORM_URL ? 'We’ll also open our short investor form in a new tab.' : 'We’ll share our investor information with you.'}</span>
                    </span>
                  </label>
                  <button type="submit" className="group btn-primary w-full">
                    Send message <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* investors */}
      <section className="bg-bg pb-20 md:pb-28">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[22px] bg-lime p-7 md:rounded-[28px] md:p-12">
            <TrendingUp className="pointer-events-none absolute -right-6 -top-6 h-48 w-48 text-fg/[0.06] md:h-72 md:w-72" strokeWidth={1.25} />
            <div className="relative grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
              <div>
                <span className="eyebrow">Investors</span>
                <h2 className="mt-4 max-w-xl font-display text-[clamp(1.8rem,1rem+2.4vw,3rem)] font-medium leading-[1.05] tracking-[-0.04em]">
                  Want to invest in the charging grid for the sky?
                </h2>
                <p className="mt-4 max-w-lg text-[15px] text-fg/75">
                  AeroGrid is an early-stage company building drone charging infrastructure from Bhubaneswar for commercial and defence fleets. Register your interest and we’ll reach out.
                </p>
              </div>
              <div className="flex flex-col items-start gap-3 md:items-end">
                {INVESTOR_FORM_URL ? (
                  <a href={INVESTOR_FORM_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">Register interest <ArrowUpRight size={15} /></a>
                ) : (
                  <a
                    href="#enquiry"
                    onClick={(e) => { e.preventDefault(); setTopic('Investment'); setInvest(true); document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }}
                    className="btn-primary"
                  >
                    Register interest <ArrowRight size={15} />
                  </a>
                )}
                <a href={`mailto:${EMAIL}?subject=${encodeURIComponent('Investor enquiry — AeroGrid')}`} className="text-sm font-medium underline-offset-4 hover:underline">or email {EMAIL}</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function InfoCard({ icon: Icon, label, href, external, children }: { icon: typeof Mail; label: string; href?: string; external?: boolean; children: React.ReactNode }) {
  const body = (
    <>
      <Icon size={17} strokeWidth={1.75} className="text-brand" />
      <div className="mt-4 text-xs font-semibold text-muted">{label}</div>
      <div className="mt-1 break-words text-[15px] text-fg">{children}</div>
    </>
  )
  const cls = 'block rounded-2xl border border-line bg-surface p-5 transition-colors'
  return href ? (
    <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className={`${cls} hover:border-white/20`}>{body}</a>
  ) : (
    <div className={cls}>{body}</div>
  )
}

function Field({ label, name, type = 'text', textarea, required }: { label: string; name: string; type?: string; textarea?: boolean; required?: boolean }) {
  const cls = 'mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-[15px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/20'
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}{required && <span className="text-muted"> *</span>}</span>
      {textarea ? <textarea name={name} required={required} rows={5} className={`${cls} resize-none`} /> : <input name={name} type={type} required={required} className={cls} />}
    </label>
  )
}
