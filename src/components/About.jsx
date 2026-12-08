import { about } from '../content.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'
import CharacterModel from './CharacterModel.jsx'
import SkillIcon from './SkillIcon.jsx'

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container">
        <SectionHeading
          eyebrow="About"
          title="关于我"
          desc="一些经历，和一些还在长出来的能力。"
        />

        <div className="about__intro">
          <Reveal className="about__intro-text">
            <div className="about__card">
              <p className="about__lead">
                {about.introParts[0]}
                <strong className="about__lead-em">{about.introParts[1]}</strong>
                {about.introParts[2]}
              </p>
            </div>
          </Reveal>
          <div className="about__intro-model">
            <CharacterModel />
          </div>
        </div>

        <div className="about__cols">
          <Reveal className="timeline" delay={60}>
            <h3 className="timeline__title">
              <span className="timeline__icon">🎓</span> 教育背景
            </h3>
            <ul>
              {about.education.map((item) => (
                <li className="titem" key={item.title}>
                  <span className="titem__period">{item.period}</span>
                  <h4 className="titem__title">{item.title}</h4>
                  <p className="titem__org">{item.org}</p>
                  <p className="titem__desc">{item.desc}</p>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="timeline" delay={140}>
            <h3 className="timeline__title">
              <span className="timeline__icon">🔬</span> 实习与科研项目
            </h3>
            <ul>
              {about.experience.map((item) => (
                <li className="titem" key={item.title}>
                  {item.period && <span className="titem__period">{item.period}</span>}
                  <h4 className="titem__title">{item.title}</h4>
                  {item.org && <p className="titem__org">{item.org}</p>}
                  {item.desc && <p className="titem__desc">{item.desc}</p>}
                </li>
              ))}
            </ul>

            <h4 className="research__label">科研项目</h4>
            <ol className="research__list">
              {about.research.map((r) => (
                <li className="research__item" key={r.title}>
                  <a className="research__title" href={r.href} target="_blank" rel="noreferrer">
                    {r.title}
                  </a>
                  {r.linkLabel && r.linkHref && (
                    <>
                      {' '}
                      <a
                        className="research__title research__link"
                        href={r.linkHref}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {r.linkLabel}
                      </a>
                    </>
                  )}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <div className="skills">
          {about.skills.map((g, i) => (
            <Reveal className={`skills__group skills__group--${i}`} key={g.group} delay={i * 80}>
              <h4 className="skills__name">{g.group}</h4>
              <ul className="skills__list">
                {g.items.map((s) => (
                  <li className="skill" key={s.name}>
                    <span className="skill__icon" aria-hidden="true">
                      <SkillIcon name={s.icon} />
                    </span>
                    <span className="skill__name">{s.name}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
