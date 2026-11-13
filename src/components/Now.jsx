import { now } from '../content.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'

export default function Now() {
  return (
    <section id="now" className="section">
      <div className="container">
        <SectionHeading
          eyebrow="Now"
          title="最近状况"
          desc="一个会定期更新的小板块，记下此刻的状态。"
        />

        <Reveal>
          <div className="now card">
            <div className="now__head">
              <span className="now__pulse" aria-hidden="true" />
              <span className="now__label">正在发生</span>
              <span className="now__updated">更新于 {now.updated}</span>
            </div>
            <ul className="now__list">
              {now.items.map((it) => (
                <li className="now__row" key={it.label}>
                  <span className="now__key">{it.label}</span>
                  <span className="now__val">{it.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
