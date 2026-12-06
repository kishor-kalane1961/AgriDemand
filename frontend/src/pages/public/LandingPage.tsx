import { useI18n } from '../../i18n/locale'
import {
  ArrowRight, ArrowUp, Bell, ChartNoAxesCombined, Check, ClipboardList, Database, ImageIcon, Layers3,
  Leaf, Package, Search, ShieldCheck, Sparkles, Sprout, Store, Truck, UserRoundPlus, Users, Warehouse,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import farmHero from '../../assets/home/farm-hero.webp'
import farmHeroSmall from '../../assets/home/farm-hero-small.webp'
import farmerField from '../../assets/home/farmer-field.webp'
import agriShop from '../../assets/home/agri-shop.webp'
import { HomeBrand, HomeLink } from './HomeNavigation'
import './LandingPage.css'

const copyrightYear = new Date().getFullYear()

const highlights = [
  { icon: Users, title: 'Three connected roles', description: 'Farmers, shop owners, and administrators.' },
  { icon: ShieldCheck, title: 'Secure marketplace', description: 'Role-based accounts protect access.' },
  { icon: Package, title: 'Live stock availability', description: 'Stock reflects inventory and order updates.' },
  { icon: Layers3, title: 'One workspace', description: 'Keep farm, product, and order records together.' },
]

const features = [
  { icon: Sprout, title: 'Crop Management', description: 'Record crops, acreage, growing seasons, and expected harvest dates.' },
  { icon: Store, title: 'Agricultural Marketplace', description: 'Browse agricultural supplies by category, price, and shop availability.' },
  { icon: Warehouse, title: 'Product & Inventory Management', description: 'Manage the catalog, update stock, and monitor low-stock and expiring items.' },
  { icon: ClipboardList, title: 'Requirements & Enquiries', description: 'Submit input requirements, ask about products, and read shop replies.' },
  { icon: Truck, title: 'Order Management & Tracking', description: 'Place orders and follow their status from confirmation through completion.' },
  { icon: ChartNoAxesCombined, title: 'Sales & Analytics', description: 'See completed sales, product performance, and order activity in live reports.' },
  { icon: Bell, title: 'Notifications', description: 'Get in-app updates on orders, enquiries, and stock events.' },
  { icon: ShieldCheck, title: 'Secure Role-Based Access', description: 'Use a dedicated account and dashboard for your role.' },
]

const farmerBenefits = [
  'Manage crops and farm information',
  'Browse agricultural products',
  'Submit farming requirements',
  'Connect with agricultural shop owners',
  'Place and track orders',
  'Receive order status notifications',
]

const shopBenefits = [
  'Manage agricultural products',
  'Track inventory and stock availability',
  'Monitor low-stock and expiring products',
  'Respond to customer enquiries',
  'Manage orders and sales',
  'Analyze business performance',
]

const steps = [
  { icon: UserRoundPlus, title: 'Create Your Account', description: 'Register as a farmer or a shop owner to open your workspace.' },
  { icon: Search, title: 'Explore Products and Requirements', description: 'Browse shop listings or record the agricultural inputs you need.' },
  { icon: Store, title: 'Connect and Place Orders', description: 'Send a product enquiry, respond to a farmer, or place an order.' },
  { icon: Truck, title: 'Track and Manage Transactions', description: 'Follow order status and review stock or completed sales.' },
]

const upcoming = [
  { icon: ChartNoAxesCombined, title: 'AI Demand Forecasting', description: 'Seasonal demand estimates for agricultural inputs.' },
  { icon: Sparkles, title: 'Intelligent Product Recommendations', description: 'Suggestions informed by crop and product records.' },
  { icon: Warehouse, title: 'Data-Driven Inventory Planning', description: 'Planning tools for stock and replenishment.' },
  { icon: Database, title: 'Dataset Management', description: 'Tools for maintaining data used in forecasting.' },
]

function HomePhoto({ src, alt, hero = false }: { src: string; alt: string; hero?: boolean }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={hero ? 'home-photo home-photo-hero' : 'home-photo'}>
      {failed ? <div className="home-photo-fallback" role="img" aria-label={alt}><ImageIcon size={48} aria-hidden="true" /></div> : (
        <img
          src={src}
          srcSet={hero ? farmHeroSmall + ' 760w, ' + farmHero + ' 1440w' : undefined}
          sizes={hero ? '(min-width: 1440px) 660px, (min-width: 1100px) 47vw, (min-width: 768px) 720px, 92vw' : undefined}
          alt={alt}
          loading={hero ? 'eager' : 'lazy'}
          fetchPriority={hero ? 'high' : undefined}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}

function HomeFooter() {
  const { t } = useI18n()
  return (
    <footer className="home-footer">
      <div className="home-container">
        <div className="home-footer-grid">
          <div className="home-footer-intro">
            <HomeBrand />
            <p>{t("A shared workspace for crop records, agricultural supplies, and shop operations.")}</p>
          </div>
          <nav aria-label={t("Quick links")} className="home-footer-links">
            <h2>{t("Quick Links")}</h2>
            <HomeLink to="/features">{t("Features")}</HomeLink>
            <HomeLink to="/how-it-works">{t("How It Works")}</HomeLink>
            <HomeLink to="/about">{t("About Us")}</HomeLink>
          </nav>
          <nav aria-label={t("Portal links")} className="home-footer-links">
            <h2>{t("Portals")}</h2>
            <HomeLink to="/login?role=FARMER">{t("Farmer login")}</HomeLink>
            <HomeLink to="/login?role=SHOP_OWNER">{t("Shop owner login")}</HomeLink>
            <HomeLink to="/admin/login">{t("Admin login")}</HomeLink>
          </nav>
          <nav aria-label={t("Support")} className="home-footer-links">
            <h2>{t("Support")}</h2>
            <HomeLink to="/contact">{t("Contact Us")}</HomeLink>
          </nav>
        </div>
        <div className="home-footer-bottom">
          <p>© {copyrightYear}{t("AgriDemand")}</p>
          <a className="home-back-top" href="#home">{t("Back to Top")}{' '}<ArrowUp size={18} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  )
}

export function LandingPage() {
  const { t, language, number } = useI18n()
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const anchor = document.getElementById(window.location.hash.slice(1))
    if (anchor && main.current?.contains(anchor)) anchor.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (!main.current || !('IntersectionObserver' in window)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('home-revealed')
          observer.unobserve(entry.target)
        }
      }
    }, { rootMargin: '0px 0px -36px', threshold: 0.05 })

    main.current.querySelectorAll('[data-home-reveal]').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <main ref={main} id="main-content" tabIndex={-1}>
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-container home-hero-grid">
            <div className="home-hero-copy">
              <p className="home-eyebrow home-pill"><Leaf size={17} aria-hidden="true" />{t("Agricultural technology")}</p>
              <h1 id="home-title">
                {language === 'mr' ? <><span>{t("Empowering Farmers.")}</span><span><em>{t("Connecting Agri Shops.")}</em></span></> : <>
                <span>{t("Empowering")}{' '}<em>{t("Farmers.")}</em></span>{' '}
                <span>{t("Connecting")}{' '}<em>{t("Agri Shops.")}</em></span>
                </>}
              </h1>
              <p className="home-hero-description">{t("Manage crops, find agricultural supplies, and keep orders and inventory in sync. AgriDemand brings farmers and shops into one shared platform.")}</p>
              <div className="home-actions">
                <HomeLink to="/register" className="home-button home-button-primary">{t("Get Started")}{' '}<ArrowRight size={20} aria-hidden="true" /></HomeLink>
                <a href="#features" className="home-button home-button-outline">{t("Explore Features")}</a>
              </div>
            </div>
            <div className="home-hero-visual">
              <HomePhoto src={farmHero} hero alt={t("A farmer using a tablet among rows of green crops in India")} />
              <ul className="home-callouts" aria-label={t("Platform workflows")}>
                <li><span className="home-callout-icon"><Sprout size={22} aria-hidden="true" /></span><span>{t("Crop management")}</span></li>
                <li><span className="home-callout-icon"><Package size={22} aria-hidden="true" /></span><span>{t("Smart inventory")}</span></li>
                <li><span className="home-callout-icon"><Store size={22} aria-hidden="true" /></span><span>{t("Connected marketplace")}</span></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="home-highlight-band" aria-label={t("Platform highlights")}>
          <div className="home-container">
            <ul className="home-highlights">
              {highlights.map(({ icon: Icon, title, description }) => (
                <li key={title} data-home-reveal>
                  <span className="home-feature-icon"><Icon size={24} aria-hidden="true" /></span>
                  <div><h2>{t(title)}</h2><p>{t(description)}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="features" className="home-section home-features" aria-labelledby="home-features-title">
          <div className="home-container">
            <div className="home-section-intro" data-home-reveal>
              <p className="home-eyebrow">{t("Platform Features")}</p>
              <h2 id="home-features-title">{t("From the field to the shop")}</h2>
              <p>{t("Track what you grow, what you need, and what’s available in one place.")}</p>
            </div>
            <ul className="home-feature-grid">
              {features.map(({ icon: Icon, title, description }) => (
                <li className="home-feature-card" key={title} data-home-reveal>
                  <span className="home-feature-icon"><Icon size={25} aria-hidden="true" /></span>
                  <h3>{t(title)}</h3>
                  <p>{t(description)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="farmers" className="home-section home-story" aria-labelledby="home-farmer-title">
          <div className="home-container home-story-grid home-story-photo-first">
            <div className="home-story-copy" data-home-reveal>
              <p className="home-eyebrow">{t("For Farmers")}</p>
              <h2 id="home-farmer-title">{t("Everything Farmers Need, in One Place.")}</h2>
              <ul className="home-benefits">
                {farmerBenefits.map(benefit => <li key={benefit}><Check size={18} aria-hidden="true" />{t(benefit)}</li>)}
              </ul>
              <HomeLink to="/register/farmer" className="home-button home-button-primary">{t("Register as Farmer")}{' '}<ArrowRight size={20} aria-hidden="true" /></HomeLink>
            </div>
            <div className="home-story-media" data-home-reveal>
              <HomePhoto src={farmerField} alt={t("A woman farmer examining leaves in a planted vegetable field")} />
            </div>
          </div>
        </section>

        <section id="shop-owners" className="home-section home-story home-story-tinted" aria-labelledby="home-shop-title">
          <div className="home-container home-story-grid">
            <div className="home-story-copy" data-home-reveal>
              <p className="home-eyebrow">{t("For Shop Owners")}</p>
              <h2 id="home-shop-title">{t("Grow Your Agri Business Digitally.")}</h2>
              <ul className="home-benefits">
                {shopBenefits.map(benefit => <li key={benefit}><Check size={18} aria-hidden="true" />{t(benefit)}</li>)}
              </ul>
              <HomeLink to="/register/shop" className="home-button home-button-primary">{t("Register as Shop Owner")}{' '}<ArrowRight size={20} aria-hidden="true" /></HomeLink>
            </div>
            <div className="home-story-media" data-home-reveal>
              <HomePhoto src={agriShop} alt={t("An agricultural shop owner checking inventory beside shelves and seed sacks")} />
            </div>
          </div>
        </section>

        <section id="how-it-works" className="home-section" aria-labelledby="home-how-title">
          <div className="home-container">
            <div className="home-section-intro home-section-centered" data-home-reveal>
              <p className="home-eyebrow">{t("How It Works")}</p>
              <h2 id="home-how-title">{t("From sign-up to order tracking")}</h2>
            </div>
            <ol className="home-steps">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <li key={title} data-home-reveal>
                  <span className="home-step-icon"><Icon size={27} aria-hidden="true" /><span aria-hidden="true">{number(index + 1).padStart(2, number(0))}</span></span>
                  <div><h3>{t(title)}</h3><p>{t(description)}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="home-section home-ai" aria-labelledby="home-ai-title">
          <div className="home-container">
            <div className="home-ai-panel" data-home-reveal>
              <div>
                <p className="home-eyebrow home-pill"><Sparkles size={17} aria-hidden="true" />{t("Coming Soon")}</p>
                <h2 id="home-ai-title">{t("Upcoming AI Features")}</h2>
                <p className="home-ai-intro">{t("We’re planning AI tools to help farmers and shops make better-informed decisions about agricultural supplies.")}</p>
              </div>
              <ul className="home-ai-list">
                {upcoming.map(({ icon: Icon, title, description }) => (
                  <li key={title}><Icon size={23} aria-hidden="true" /><div><h3>{t(title)}</h3><p>{t(description)}</p></div></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="about" className="home-section" aria-labelledby="home-about-title">
          <div className="home-container home-about" data-home-reveal>
            <div>
              <p className="home-eyebrow">{t("About Us")}</p>
              <h2 id="home-about-title">{t("About AgriDemand")}</h2>
            </div>
            <div className="home-about-copy">
              <p>{t("Farmers need a reliable way to find supplies, and shops need up-to-date records of stock and orders. When that information is spread across calls, messages, and paper records, both sides lose time.")}</p>
              <p>{t("AgriDemand connects farmers and agricultural shops through a shared marketplace and centralized records. Demand forecasting is planned for a future release.")}</p>
              <HomeLink to="/about" className="home-text-link">{t("Read more about AgriDemand")}{' '}<ArrowRight size={20} aria-hidden="true" /></HomeLink>
            </div>
          </div>
        </section>

        <section className="home-section home-cta" aria-labelledby="home-cta-title">
          <div className="home-container" data-home-reveal>
            <h2 id="home-cta-title">{t("Be Part of the Future of Agriculture.")}</h2>
            <p>{t("Start managing your farm or shop in one connected workspace.")}</p>
            <div className="home-actions">
              <HomeLink to="/register/farmer" className="home-button home-button-light">{t("Join as Farmer")}{' '}<ArrowRight size={20} aria-hidden="true" /></HomeLink>
              <HomeLink to="/register/shop" className="home-button home-button-outline-light">{t("Join as Shop Owner")}</HomeLink>
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </>
  )
}
