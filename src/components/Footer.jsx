import { profile, site, footer } from '../content.js'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <nav className="footer__links" aria-label="页脚导航">
          {site.nav.map((n) => (
            <a key={n.id} href={`#${n.id}`}>
              {n.label}
            </a>
          ))}
        </nav>

        <p className="footer__meta">
          © {year} {profile.name}{footer.note ? ` · ${footer.note}` : ''}
        </p>
      </div>
    </footer>
  )
}
