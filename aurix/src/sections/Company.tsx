import { useEffect, useRef, useState } from 'react'
import { Pinned, useReveal } from '../ui/Pinned'
import { BeamSection, FloorPlan } from '../ui/drawings'
import { Logo, MarkX } from '../ui/Logo'
import { NAV, PILLARS, PROJECTS, REGION, SERVICES } from '../data/content'
import { goTo, gsap } from '../lib/scroll'
import { hasWebGL } from '../lib/quality'
import { live, useUI } from '../lib/store'

const Img = ({ n, alt, w = 1600, h = 900 }: { n: string; alt: string; w?: number; h?: number }) => <img src={`renders/${n}.webp`} alt={alt} width={w} height={h} loading="lazy" decoding="async" />

export function Services() {
  const ref = useReveal<HTMLElement>()
  const [a, b, c, d, e] = SERVICES
  return (
    <section id="servicos" ref={ref} className="services" tabIndex={-1} aria-labelledby="sv-t">
      <h2 id="sv-t" className="sv-title" data-rise>Cinco frentes.<br />Um só canteiro.</h2>
      <article className="sv sv1">
        <figure data-mask><Img n="svc-industrial" alt="Interior de galpão industrial com ponte rolante" /></figure>
        <div data-rise><span className="sv-n">{a.n}</span><h3>{a.t}</h3><p>{a.d}</p></div>
      </article>
      <article className="sv sv2">
        <div className="sv2-t" data-rise><span className="sv-n">{b.n}</span><h3>{b.t}</h3><p>{b.d}</p></div>
        <div className="sv2-d" data-draw><BeamSection /></div>
        <figure data-mask><Img n="svc-metal" alt="Ligação parafusada entre viga laranja e pilar de aço" w={900} h={1200} /></figure>
      </article>
      <article className="sv sv3">
        <figure><div data-drift><Img n="svc-comercial" alt="Torre corporativa iluminada na hora azul" /></div></figure>
        <h3>{c.t}</h3>
        <p><span className="sv-n">{c.n}</span>{c.d}</p>
      </article>
      <article className="sv sv4">
        <div data-rise><span className="sv-n">{d.n}</span><h3>{d.t}</h3><p>{d.d}</p></div>
        <div className="sv4-d" data-draw><FloorPlan /></div>
        <figure data-mask><Img n="svc-projeto" alt="Engenheira conferindo o projeto no tablet, na laje em construção" /></figure>
      </article>
      <article className="sv sv5">
        <figure><div data-drift><Img n="svc-infra" alt="Viaduto de concreto sobre rio, em perspectiva" w={2000} h={860} /></div></figure>
        <div data-rise><span className="sv-n">{e.n}</span><h3>{e.t}</h3><p>{e.d}</p></div>
      </article>
    </section>
  )
}

export function ProjectsSection() {
  const flat = useUI((u) => !!u.error) || !hasWebGL
  const idx = useRef<HTMLUListElement>(null)
  useEffect(() => {
    let last = -1
    const f = () => { const i = Math.min(3, Math.floor(live.projects * 4)); if (i !== last) { last = i; idx.current?.childNodes.forEach((n, k) => (n as HTMLElement).classList.toggle('on', k === i)) } }
    gsap.ticker.add(f)
    return () => gsap.ticker.remove(f)
  }, [])
  return (
    <Pinned id="projetos" k="projects" length={5} label="Projetos conceituais" className="projects"
      bg={flat && PROJECTS.map((p, i) => <img key={p.k} className={`still pj-s${i}`} src={`renders/svc-${['industrial', 'comercial', 'structures', 'infra'][i]}.webp`} alt="" />)}
      timeline={(tl, q) => {
        PROJECTS.forEach((_, i) => {
          const a = i / 4, b = (i + 1) / 4
          tl.set(q(`.pj${i}`), { autoAlpha: 1 }, i ? a : 0)
          tl.fromTo(q(`.pj${i} h3 span`), { yPercent: 110 }, { yPercent: 0, duration: 0.035, ease: 'power3.out' }, a + (i ? 0.006 : 0.002))
          tl.fromTo(q(`.pj${i} .pj-d`), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.025, ease: 'power2.out' }, a + 0.022)
          if (i < 3) {
            tl.set(q(`.pj${i}`), { autoAlpha: 0 }, b)
            tl.fromTo(q(`.pj-wipe i:nth-child(${i + 1})`), { xPercent: 101 }, { xPercent: -101, duration: 0.05, ease: 'power2.inOut' }, b - 0.025)
          }
          if (flat && i) tl.fromTo(q(`.pj-s${i}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, a)
        })
      }}>
      <p className="pj-tag">Conceitos de portfólio. Projetos demonstrativos, não executados.</p>
      {PROJECTS.map((p, i) => (
        <article key={p.k} className={`pj pj${i}`}>
          <h3><b>AURIX</b><span>{p.k}</span></h3>
          <div className="pj-d"><p className="pj-lead">{p.t}</p><p>{p.d}</p><ul>{p.meta.map((m) => <li key={m}>{m}</li>)}</ul></div>
        </article>
      ))}
      <ul className="pj-idx" ref={idx} aria-label="Projetos">{PROJECTS.map((p, i) => <li key={p.k} className={i ? '' : 'on'}><button type="button" onClick={() => goTo('projetos', (i + 0.35) / 4)}>{p.k}</button></li>)}</ul>
      <div className="pj-wipe" aria-hidden="true"><i /><i /><i /></div>
    </Pinned>
  )
}

export function About() {
  const ref = useReveal<HTMLElement>((q) => {
    q('.ab-x .logo-accent, .ab-x .logo-base').forEach((n: Element, i: number) => gsap.fromTo(n, { x: i === 2 ? -30 : 30, y: -30, opacity: 0 }, { x: 0, y: 0, opacity: 1, scrollTrigger: { trigger: '.ab-x', start: 'top 85%', end: 'top 30%', scrub: 0.6 } }))
  })
  return (
    <section id="aurix" ref={ref} className="about" tabIndex={-1} aria-labelledby="ab-t">
      <MarkX className="ab-x" />
      <h2 id="ab-t" data-rise>Construindo o que move o futuro.</h2>
      <p className="ab-p" data-rise>A AURIX representa uma visão de engenharia orientada pela precisão, tecnologia e excelência construtiva. Uma marca criada para demonstrar como planejamento, conhecimento técnico e inovação podem transformar grandes ideias em estruturas extraordinárias.</p>
      <ol className="pillars">
        {PILLARS.map((p, i) => <li key={p.t} data-rise style={{ '--i': i } as React.CSSProperties}><h3>{p.t}</h3><p>{p.d}</p></li>)}
      </ol>
      <p className="ab-reg" data-rise><b>Onde a marca atua, no conceito</b>{REGION.map((r) => <span key={r}>{r}</span>)}</p>
    </section>
  )
}

const KINDS = ['Industrial', 'Metálica', 'Comercial', 'Projeto', 'Infraestrutura']
export function Finale() {
  const flat = useUI((u) => !!u.error) || !hasWebGL
  const [kind, setKind] = useState(KINDS[0])
  const [state, setState] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const f = new FormData(form.current!)
    const txt = `Briefing AURIX\nTipo de obra: ${kind}\nLocal: ${f.get('local') || 'a definir'}\nNome: ${f.get('nome')}\n\n${f.get('msg')}`
    try { await navigator.clipboard.writeText(txt); setState('Briefing copiado. É só colar onde quiser.') } catch { setState('O navegador bloqueou a cópia. Selecione e copie o texto manualmente.') }
  }
  return (
    <>
      <Pinned id="encerramento" k="finale" length={1.7} label="Encerramento" className="finale" bg={flat && <img className="still on" src="renders/finale.webp" alt="" />}
        timeline={(tl, q) => {
          tl.fromTo(q('.fn-a'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.3)
          tl.fromTo(q('.fn-b'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.55)
        }}>
        <h2><span className="fn-a">O futuro não se imagina.</span><span className="fn-b">Se constrói.</span></h2>
      </Pinned>
      <section id="contato" className="contact" tabIndex={-1} aria-labelledby="ct-t">
        <div className="ct-l">
          <h2 id="ct-t">Tem algo grande para erguer?</h2>
          <p>Monte aqui o resumo da sua obra. Como a AURIX é uma marca fictícia de portfólio, nada é enviado: o botão copia o briefing para você usar onde quiser.</p>
          <p className="ct-loc">Porto Real, Rio de Janeiro, Brasil<small>Localização fictícia</small></p>
        </div>
        <form ref={form} onSubmit={submit}>
          <fieldset><legend>Tipo de obra</legend><div className="chips">{KINDS.map((k) => <label key={k}><input type="radio" name="tipo" value={k} checked={kind === k} onChange={() => setKind(k)} /><span>{k}</span></label>)}</div></fieldset>
          <label className="fl"><span>Seu nome</span><input name="nome" id="ct-nome" autoComplete="name" required /></label>
          <label className="fl"><span>Cidade ou região</span><input name="local" id="ct-local" placeholder="Ex.: Resende" /></label>
          <label className="fl"><span>O que precisa ser construído</span><textarea name="msg" id="ct-msg" rows={4} required /></label>
          <button type="submit" className="btn">Copiar briefing</button>
          <p role="status" className="ct-s">{state}</p>
        </form>
      </section>
      <footer className="foot">
        <Logo className="foot-logo" />
        <nav aria-label="Rodapé">{NAV.map(([id, t]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); goTo(id) }}>{t}</a>)}</nav>
        <p>Marca fictícia criada para demonstração de portfólio. Projetos, região e contatos são conceituais.</p>
      </footer>
    </>
  )
}
