import { file } from './base'
import { Cave } from './ui/Cave'
import { Hero } from './ui/Hero'
import { Mark } from './ui/Mark'

export default function App() {
  return (
    <>
      <a className="skip" href="#formula">Skip the opening</a>
      <header className="top">
        <a className="logo" href="#top" aria-label="VYTRON LABS, back to the opening">
          <Mark className="logo__mark" />
          <span>VYTRON LABS<small>Performance, engineered.</small></span>
        </a>
        <nav aria-label="Main">
          <a href="#top">Products</a>
          <a href="#formula">Formula</a>
          <a href="#credits">Credits</a>
        </nav>
        <a className="top__cta" href="#formula">Explore the formula</a>
      </header>
      <main>
        <Hero />
        <section id="formula" className="formula" tabIndex={-1}>
          <img className="formula__ice" src={file('worlds/cave.webp')} alt="" loading="lazy" />
          <h2>Your daily<br />discipline.</h2>
          <div className="formula__row">
            <p>Designed for the work behind every result. VYTRON WHEY is the first tub in a range of four.</p>
            <dl>
              <div><dd>VL–01</dd><dt>Line</dt></div>
              <div><dd>Powder</dd><dt>Format</dt></div>
              <div><dd>Concept</dd><dt>Status</dt></div>
            </dl>
          </div>
          <p className="formula__note">Fictional product. No nutrition facts are published and none are implied.</p>
        </section>
        <Cave />
      </main>
      <footer id="credits" className="end">
        <p className="end__sign">Performance,<br />engineered.</p>
        <div className="end__credits">
          <div><h3>Design &amp; development</h3><p>NSL Studio</p></div>
          <div><h3>In collaboration with</h3><p>Publikkar</p></div>
          <p className="end__note">VYTRON LABS is a fictional brand, created as a portfolio concept.</p>
        </div>
      </footer>
    </>
  )
}
