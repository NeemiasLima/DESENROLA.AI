import { useEffect, useRef, useState } from 'react'
import { hoist, Lines, Pinned, useReveal, wipe } from '../ui/Pinned'
import { BeamSection, FloorPlan } from '../ui/drawings'
import { Logo } from '../ui/Logo'
import { NAV, PILLARS, PROJECTS, PUBLIKKAR, REGION, SERVICES } from '../data/content'
import { goTo, gsap } from '../lib/scroll'
import { hasWebGL } from '../lib/quality'
import { live, setUI, useUI } from '../lib/store'

const Img = ({ n, alt, w = 1600, h = 900 }: { n: string; alt: string; w?: number; h?: number }) => <img src={`renders/${n}.webp`} alt={alt} width={w} height={h} loading="lazy" decoding="async" />

/** Leva ao resumo de obra com o tipo já marcado. */
const Ask = ({ k, t }: { k: string; t: string }) => <a className="lnk" href="#contato" onClick={(e) => { e.preventDefault(); setUI({ kind: k }); goTo('contato') }}>{t}</a>

export function Services() {
  const ref = useReveal<HTMLElement>()
  const [a, b, c, d, e] = SERVICES
  return (
    <section id="servicos" ref={ref} className="services" tabIndex={-1} aria-labelledby="sv-t">
      <h2 id="sv-t" className="sv-title plate" data-lines><Lines of={['Cinco frentes.', 'Um só canteiro.']} /></h2>
      <article className="sv sv1">
        <figure data-mask><Img n="svc-industrial" alt="Interior de galpão industrial com ponte rolante" /></figure>
        <h3>{a.t}</h3><p>{a.d}</p><Ask k={a.k} t="Descrever um galpão" />
      </article>
      <article className="sv sv2">
        <div className="sv2-d" data-draw><BeamSection /></div>
        <div className="sv2-t"><h3>{b.t}</h3><p>{b.d}</p><Ask k={b.k} t="Descrever uma estrutura" /></div>
        <figure data-mask><Img n="svc-metal" alt="Ligação parafusada entre viga laranja e pilar de aço" w={900} h={1200} /></figure>
      </article>
      <article className="sv sv3">
        <figure><div data-drift><Img n="svc-comercial" alt="Torre corporativa iluminada na hora azul" /></div></figure>
        <h3 className="plate" data-lines><Lines of={['Edifícios', 'comerciais']} /></h3>
        <div><p>{c.d}</p><Ask k={c.k} t="Descrever um edifício" /></div>
      </article>
      <article className="sv sv4">
        <figure data-mask><Img n="svc-projeto" alt="Engenheira conferindo o projeto no tablet, na laje em construção" /></figure>
        <div className="sv4-d" data-draw><FloorPlan /></div>
        <div className="sv4-t"><h3>{d.t}</h3><p>{d.d}</p><Ask k={d.k} t="Descrever um projeto" /></div>
      </article>
      <article className="sv sv5">
        <div className="sv5-t"><h3>{e.t}</h3><p>{e.d}</p><Ask k={e.k} t="Descrever uma obra de infraestrutura" /></div>
        <figure><div data-drift><Img n="svc-infra" alt="Viaduto de concreto sobre rio, em perspectiva" w={2000} h={860} /></div></figure>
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
      bg={flat && PROJECTS.map((p, i) => <img key={p.k} className={`still pj-s${i}${i ? '' : ' on'}`} src={`renders/svc-${['industrial', 'comercial', 'structures', 'infra'][i]}.webp`} alt="" />)}
      timeline={(tl, q) => {
        PROJECTS.forEach((_, i) => {
          const a = i / 4, b = (i + 1) / 4
          tl.set(q(`.pj${i}`), { autoAlpha: 1 }, i ? a : 0)
          hoist(tl, q(`.pj${i} .ln > span`), a + (i ? 0.012 : 0.004), null, 0.035)
          wipe(tl, q(`.pj${i} .pj-d`), a + (i ? 0.03 : 0.016), null, 0.03)
          if (i < 3) {
            tl.set(q(`.pj${i}`), { autoAlpha: 0 }, b)
            // corte por uma aresta fina no ângulo da viga da marca
            tl.fromTo(q(`.pj-wipe i:nth-child(${i + 1})`), { xPercent: 112 }, { xPercent: -112, duration: 0.05, ease: 'power2.inOut' }, b - 0.025)
          }
          if (flat && i) tl.fromTo(q(`.pj-s${i}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, a)
        })
      }}>
      {PROJECTS.map((p, i) => (
        <article key={p.k} className={`pj pj${i}`}>
          <h3 className="plate"><Lines of={['AURIX', p.k]} /></h3>
          <div className="pj-d">
            <div><p className="pj-lead">{p.t}</p><p>{p.d}</p></div>
            <dl>{p.meta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
        </article>
      ))}
      <p className="pj-tag">Estudos de portfólio, não executados</p>
      <div className="pj-ctl">
        <ul ref={idx} aria-label="Projetos">{PROJECTS.map((p, i) => <li key={p.k} className={i ? '' : 'on'}><button type="button" onClick={() => goTo('projetos', (i + 0.45) / 4)}>{p.k}</button></li>)}</ul>
        {([['Projeto anterior', -1, 'M20 5L9 16l11 11'], ['Próximo projeto', 1, 'M12 5l11 11L12 27']] as const).map(([t, s, d]) => <button key={t} type="button" className="ctl" aria-label={t} onClick={() => goTo('projetos', (Math.min(3, Math.max(0, Math.min(3, Math.floor(live.projects * 4)) + s)) + 0.45) / 4)}><svg viewBox="0 0 32 32" aria-hidden="true"><path d={d} /></svg></button>)}
      </div>
      <div className="pj-wipe" aria-hidden="true"><i /><i /><i /></div>
    </Pinned>
  )
}

export function About() {
  const ref = useReveal<HTMLElement>()
  return (
    <section id="aurix" ref={ref} className="about" tabIndex={-1} aria-labelledby="ab-t">
      <h2 id="ab-t" className="plate" data-lines><Lines of={['Uma construtora', 'erguida do zero.']} /></h2>
      <p className="ab-p">A AURIX é uma marca fictícia, criada para mostrar como uma empresa de engenharia pode se apresentar: com a obra em primeiro plano. O terreno, a torre, as máquinas e a equipe desta página foram modelados em escala real e montados etapa por etapa.</p>
      <figure data-mask><Img n="entrega" alt="Torre da AURIX concluída, com os pavimentos acesos" /></figure>
      <dl className="pillars">
        {PILLARS.map((p) => <div key={p.t}><dt>{p.t}</dt><dd>{p.d}</dd></div>)}
      </dl>
      <p className="ab-reg"><b>Região imaginada para a marca</b>{REGION.join(', ')}</p>
    </section>
  )
}

/** A demonstração termina aqui: quem fala agora é a agência, e estes contatos são reais. */
function MadeBy() {
  const ref = useReveal<HTMLElement>()
  return (
    <section id="publikkar" ref={ref} className="made" aria-labelledby="mb-t">
      <img src="marca/publikkar.webp" alt="" width={500} height={500} loading="lazy" />
      <div>
        <h2 id="mb-t" className="plate" data-lines><Lines of={['Quer um site assim', 'para a sua empresa?']} /></h2>
        <p>A AURIX não existe, mas este site sim. Ele foi criado pela {PUBLIKKAR.nome}, de Resende, no Rio de Janeiro.</p>
        <div className="made-go">
          <a className="btn" href={PUBLIKKAR.whatsapp.url} target="_blank" rel="noreferrer">Conversar no WhatsApp</a>
          <a className="lnk" href={PUBLIKKAR.site} target="_blank" rel="noreferrer">Conhecer a agência</a>
          <a className="lnk" href={PUBLIKKAR.instagram} target="_blank" rel="noreferrer">Ver no Instagram</a>
        </div>
      </div>
    </section>
  )
}

const KINDS = ['Industrial', 'Metálica', 'Comercial', 'Projeto', 'Infraestrutura']
export function Finale() {
  const flat = useUI((u) => !!u.error) || !hasWebGL
  const kind = useUI((u) => u.kind)
  const [state, setState] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const f = new FormData(form.current!)
    const txt = `Resumo de obra AURIX\nTipo de obra: ${kind}\nLocal: ${f.get('local') || 'a definir'}\nNome: ${f.get('nome')}\n\n${f.get('msg')}`
    try { await navigator.clipboard.writeText(txt); setState('Resumo copiado. É só colar onde quiser.') } catch { setState('O navegador bloqueou a cópia. Selecione e copie o texto manualmente.') }
  }
  return (
    <>
      <Pinned id="encerramento" k="finale" length={1.7} label="Encerramento" className="finale" bg={flat && <img className="still on" src="renders/finale.webp" alt="" />}
        timeline={(tl, q) => {
          hoist(tl, q('.fn-a .ln > span'), 0.28, null, 0.16)
          hoist(tl, q('.fn-b .ln > span'), 0.56, null, 0.16)
        }}>
        <h2 className="plate"><span className="fn-a"><Lines of={['O futuro não', 'se imagina.']} /></span><span className="fn-b"><Lines of={['Se constrói.']} /></span></h2>
      </Pinned>
      <section id="contato" className="contact" tabIndex={-1} aria-labelledby="ct-t">
        <div className="ct-l">
          <h2 id="ct-t" className="plate"><Lines of={['O que vamos', 'erguer?']} /></h2>
          <p>Monte aqui o resumo da sua obra. Como a marca é fictícia, nada é enviado: o botão copia o texto para você usar onde quiser.</p>
          <p className="ct-loc">Porto Real, Rio de Janeiro, Brasil<small>Localização fictícia</small></p>
        </div>
        <form ref={form} onSubmit={submit}>
          <fieldset><legend>Tipo de obra</legend><div className="kinds">{KINDS.map((k) => <label key={k}><input type="radio" name="tipo" value={k} checked={kind === k} onChange={() => setUI({ kind: k })} /><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20L20 4" /><path className="hot" d="M4 4l16 16" /></svg>{k}</span></label>)}</div></fieldset>
          <label className="fl"><span>Seu nome</span><input name="nome" id="ct-nome" autoComplete="name" required /></label>
          <label className="fl"><span>Cidade ou região</span><input name="local" id="ct-local" placeholder="Ex.: Resende" /></label>
          <label className="fl"><span>O que precisa ser construído</span><textarea name="msg" id="ct-msg" rows={4} required /></label>
          <button type="submit" className="btn">Copiar resumo</button>
          <p role="status" className="ct-s">{state}</p>
        </form>
      </section>
      <MadeBy />
      <footer className="foot">
        <Logo className="foot-logo" />
        <nav aria-label="Rodapé">{NAV.map(([id, t]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); goTo(id) }}>{t}</a>)}</nav>
        <a className="foot-by" href={PUBLIKKAR.site} target="_blank" rel="noreferrer"><img src="marca/publikkar.webp" alt="" width={500} height={500} loading="lazy" /><span>Site criado pela<b>{PUBLIKKAR.nome}</b></span></a>
        <p>A AURIX é uma marca fictícia, criada para demonstração de portfólio. Projetos e região são conceituais.</p>
      </footer>
    </>
  )
}
