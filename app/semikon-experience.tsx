"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Lenis from "lenis";
import {
  ArrowDownRight,
  ArrowRight,
  ChevronDown,
  CircuitBoard,
  Cpu,
  Factory,
  FlaskConical,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
  Zap,
} from "lucide-react";
import PCBExperience from "./PCBExperience";

const services = [
  {
    no: "01",
    icon: CircuitBoard,
    title: "PCB Tasarımı",
    label: "Katman katman hassasiyet",
    copy: "Tek, çift ve çok katmanlı; analog, dijital, karışık sinyal ve güç devreleri. Üretime hazır, sahada güvenilir.",
  },
  {
    no: "02",
    icon: FlaskConical,
    title: "Prototip Üretim",
    label: "Hızlı test. Doğru karar.",
    copy: "Fikrinizi hızlıca fiziksel ürüne dönüştürür, kritik noktaları seri üretimden önce doğrularız.",
  },
  {
    no: "03",
    icon: Factory,
    title: "Seri Üretim",
    label: "Ölçeklenebilir kalite",
    copy: "Tedarikten dizgiye, testten teslimata kadar izlenebilir ve sürdürülebilir üretim süreci.",
  },
  {
    no: "04",
    icon: Cpu,
    title: "Elektronik AR-GE",
    label: "Probleme özel mühendislik",
    copy: "Ürün geliştirme, devre optimizasyonu ve teknik danışmanlıkla karmaşık fikirleri çalışan sistemlere dönüştürürüz.",
  },
];

const stages = [
  ["01", "Fikir", "İhtiyacınızı dinler, hedefi ve teknik sınırları netleştiririz."],
  ["02", "Şematik", "Doğru mimariyi kurar, her sinyalin yolunu planlarız."],
  ["03", "Prototip", "Tasarımı üretir, ölçer, test eder ve iyileştiririz."],
  ["04", "Üretim", "Onaylı ürünü tutarlı kaliteyle ölçeklendiririz."],
];

const faqs = [
  [
    "Elektronik proje fikrim var ancak tasarımım hazır değil. Yardımcı oluyor musunuz?",
    "Evet. Fikrin teknik gereksinimlerini birlikte çıkarıyor, şematik ve PCB tasarımından çalışan prototipe kadar tüm süreci yönetiyoruz.",
  ],
  [
    "Hangi PCB tasarım hizmetlerini sunuyorsunuz?",
    "Tek, çift ve çok katmanlı PCB’lerin yanı sıra analog, dijital, güç elektroniği ve karışık sinyal devreleri tasarlıyoruz.",
  ],
  [
    "Prototip üretim hizmetiniz bulunuyor mu?",
    "Evet. Tasarımı doğrulamak için numune kart üretimi, komponent tedariği, dizgi ve fonksiyon testlerini tek süreçte tamamlıyoruz.",
  ],
  [
    "Seri üretim sürecini de yönetiyor musunuz?",
    "Evet. Onaylı prototipten sonra tedarik, üretim, kalite kontrol ve teslimat planlamasını uçtan uca yönetiyoruz.",
  ],
  [
    "Teknik destek ve danışmanlık hizmeti veriyor musunuz?",
    "Evet. Mevcut tasarımların iyileştirilmesi, maliyet optimizasyonu, hata analizi ve üretilebilirlik konularında destek veriyoruz.",
  ],
];

function SectionCircuit({ alternate = false }: { alternate?: boolean }) {
  const left = alternate
    ? "M 24 0 V 180 H 48 V 420 H 30 V 720 H 52 V 1000"
    : "M 24 0 V 270 H 50 V 560 H 32 V 810 H 24 V 1000";
  const right = alternate
    ? "M 976 0 V 250 H 950 V 520 H 970 V 790 H 946 V 1000"
    : "M 976 0 V 160 H 952 V 470 H 972 V 740 H 976 V 1000";
  return (
    <div className="section-circuit" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
        {[left, right].map((path) => (
          <g key={path}>
            <path className="section-circuit-bed" d={path} />
            <path className="section-circuit-copper" d={path} />
            <path className="section-circuit-flow" d={path} pathLength="100" />
            <path className="section-circuit-core" d={path} pathLength="100" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function PingPongLoopVideo() {
  return (
    <div className="intro-film-media" aria-hidden="true">
      <video
        className="intro-film-video intro-film-video--visible"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/assets/semikon-video-poster.jpg"
      >
        <source src="/assets/SemikonVideo-pingpong.mp4" type="video/mp4" />
      </video>
    </div>
  );
}

function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.13,
      smoothWheel: true,
      wheelMultiplier: 0.82,
      syncTouch: false,
    });
    let animationFrame = 0;

    const update = (time: number) => {
      lenis.raf(time);
      animationFrame = window.requestAnimationFrame(update);
    };

    animationFrame = window.requestAnimationFrame(update);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      lenis.destroy();
    };
  }, []);

  return null;
}

function EngineeringGallery() {
  const galleryRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ["start end", "end start"],
  });
  const leftX = useSpring(
    useTransform(scrollYProgress, [0, 0.5, 1], [-110, 0, 24]),
    { stiffness: 75, damping: 24, mass: 0.55 },
  );
  const centerY = useSpring(
    useTransform(scrollYProgress, [0, 0.5, 1], [62, 0, -28]),
    { stiffness: 75, damping: 24, mass: 0.55 },
  );
  const rightX = useSpring(
    useTransform(scrollYProgress, [0, 0.5, 1], [110, 0, -24]),
    { stiffness: 75, damping: 24, mass: 0.55 },
  );

  return (
    <section
      className="engineering-gallery"
      ref={galleryRef}
      aria-labelledby="engineering-gallery-title"
    >
      <div className="engineering-gallery-head">
        <div>
          <div className="section-index">ÜRETİMİN İÇİNDEN</div>
          <h2 id="engineering-gallery-title">Detayda başlayan<br /><em>mühendislik.</em></h2>
        </div>
        <p>
          Tasarım, doğrulama ve üretimin her katmanında aynı hassasiyet:
          doğru bileşen, temiz sinyal ve üretime hazır sonuç.
        </p>
      </div>
      <div className="engineering-gallery-grid">
        <motion.figure className="engineering-shot engineering-shot--left" style={{ x: leftX }}>
          <div className="engineering-shot-media">
            <img
              src="/assets/pcb-macro-components.jpg"
              alt="Elektronik kart üzerindeki güç bileşenlerinin makro görünümü"
            />
          </div>
          <figcaption><span>GÜÇ ELEKTRONİĞİ</span><strong>Bileşen / katman</strong></figcaption>
        </motion.figure>
        <motion.figure className="engineering-shot engineering-shot--center" style={{ y: centerY }}>
          <div className="engineering-shot-media">
            <img
              src="/assets/pcb-closeup-lab.jpg"
              alt="Yeşil baskı devre kartının yakın plan görünümü"
            />
          </div>
          <figcaption><span>PCB TASARIMI</span><strong>İz / sinyal</strong></figcaption>
        </motion.figure>
        <motion.figure className="engineering-shot engineering-shot--right" style={{ x: rightX }}>
          <div className="engineering-shot-media">
            <img
              src="/assets/pcb-black-macro.jpg"
              alt="İşlemci ve çevre bileşenleri bulunan elektronik kart"
            />
          </div>
          <figcaption><span>DOĞRULAMA</span><strong>Ölçüm / test</strong></figcaption>
        </motion.figure>
      </div>
    </section>
  );
}

export default function SemikonExperience() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [boardActive, setBoardActive] = useState(false);
  const boardActiveRef = useRef(false);
  const revealRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const { scrollYProgress: revealProgress } = useScroll({
    target: revealRef,
    offset: ["start start", "end end"],
  });
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const filmY = useTransform(revealProgress, [0, 0.08, 0.72], ["0%", "0%", "-105%"]);
  const filmScale = useTransform(revealProgress, [0, 0.08, 0.72], [1, 1, 0.965]);
  const filmOpacity = useTransform(revealProgress, [0, 0.58, 0.74], [1, 1, 0]);

  useMotionValueEvent(revealProgress, "change", (progress) => {
    const shouldRenderBoard = progress > 0.42 && progress < 0.995;
    if (boardActiveRef.current !== shouldRenderBoard) {
      boardActiveRef.current = shouldRenderBoard;
      setBoardActive(shouldRenderBoard);
    }
  });

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), 950);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main>
      <SmoothScroll />
      <motion.div className="progress-line" style={{ scaleX }} />

      <div className={`boot-screen ${loaded ? "boot-screen--done" : ""}`} aria-hidden="true">
        <div className="boot-mark">
          <span />
          <span />
          <span />
        </div>
        <p>SİSTEM BAŞLATILIYOR</p>
        <div className="boot-track"><i /></div>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Semikon Elektronik ana sayfa">
          <img src="/assets/semikon-logo.png" alt="Semikon Elektronik" />
        </a>
        <nav className="desktop-nav" aria-label="Ana navigasyon">
          <a href="#about">Hakkımızda</a>
          <a href="#services">Hizmetler</a>
          <a href="#process">Süreç</a>
          <a className="nav-contact" href="#contact">Bir proje başlat <ArrowDownRight size={16} /></a>
        </nav>
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen((value) => !value)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <div className={`mobile-menu ${menuOpen ? "mobile-menu--open" : ""}`}>
        {["Hakkımızda", "Hizmetler", "Süreç", "İletişim"].map((item, i) => (
          <a
            key={item}
            href={["#about", "#services", "#process", "#contact"][i]}
            onClick={() => setMenuOpen(false)}
          >
            {item}
          </a>
        ))}
      </div>

      <section className="hero-reveal" ref={revealRef}>
        <section className="hero" id="top">
          <div className="hero-grid" aria-hidden="true" />
          <div className="scene-wrap">
            <PCBExperience active={boardActive} />
            <div className="pcb-interaction-hint" aria-hidden="true">
              <i />
              <span>ENERJİ AKIŞI</span>
              <strong>KARTA DOKUN</strong>
            </div>
          </div>
          <div className="hero-vignette" aria-hidden="true" />
          <div className="hero-copy">
            <h1 aria-label="Fikrinizi akıma dönüştürüyoruz">
              <motion.span initial={{ y: "110%" }} animate={loaded ? { y: 0 } : {}}>FİKRİNİZİ</motion.span>
              <motion.span initial={{ y: "110%" }} animate={loaded ? { y: 0 } : {}} transition={{ delay: 0.08 }}>AKIMA</motion.span>
              <motion.span className="outline-word" initial={{ y: "110%" }} animate={loaded ? { y: 0 } : {}} transition={{ delay: 0.16 }}>DÖNÜŞTÜRÜYORUZ.</motion.span>
            </h1>
            <motion.div
              className="hero-bottom"
              initial={{ opacity: 0, y: 18 }}
              animate={loaded ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.4 }}
            >
              <p>Elektronik projelerinize fikirden seri üretime kadar güvenilir, hızlı ve sahada çalışan çözümler.</p>
              <a className="magnetic-button" href="#contact">
                <span>PROJENİZİ KONUŞALIM</span>
                <ArrowRight size={19} />
              </a>
            </motion.div>
          </div>

          <div className="signal-card signal-card--top">
            <span>SİNYAL</span><strong>STABİL</strong><i />
          </div>
          <div className="signal-card signal-card--bottom">
            <span>GERBER</span><strong>ÜRETİME HAZIR</strong>
          </div>
          <a className="scroll-cue" href="#about">
            <span>KEŞFET</span>
            <div><i /></div>
          </a>
        </section>

        <motion.div
          className="intro-film"
          style={{ y: filmY, scale: filmScale, opacity: filmOpacity }}
          aria-label="Semikon elektronik kart tanıtım filmi"
        >
          <PingPongLoopVideo />
          <div className="intro-film-shade" aria-hidden="true" />
          <div className="intro-film-meta">
            <span>SEMİKON / SYSTEM BOOT</span>
            <span>PCB ENGINEERING / 2026</span>
          </div>
          <div className="intro-film-enter" aria-hidden="true">
            <span>SCROLL TO ENTER</span>
            <i />
          </div>
        </motion.div>
      </section>

      <section className="manifesto circuit-section circuit-section--light" id="about">
        <div className="section-index">BİZ KİMİZ</div>
        <div className="automation-module" aria-hidden="true">
          <div className="automation-module-head">
            <span>SEM / CTRL-24</span>
            <i />
          </div>
          <div className="automation-module-display">
            <small>LINE INPUT</small>
            <strong>24.0V</strong>
            <b>LIVE</b>
          </div>
          <div className="automation-module-terminals">
            {Array.from({ length: 6 }, (_, index) => <i key={index} />)}
          </div>
          <div className="automation-module-bus"><i /><i /><i /></div>
        </div>
        <div className="manifesto-layout">
          <motion.div
            className="manifesto-title"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>Biz sadece</span>
            <strong>devre çizmiyoruz.</strong>
          </motion.div>
          <motion.figure
            className="manifesto-cover-art"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            whileInView={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <img src="/assets/pcb-black-macro.jpg" alt="İşlemci merkezli elektronik kart detay görünümü" />
            <figcaption><span>FIELD NOTES</span><strong>ENGINEERING / KONYA</strong></figcaption>
          </motion.figure>
          <motion.div
            className="manifesto-copy"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.12 }}
          >
            <p>
              Fikrinizi sağlam, güvenilir ve sahada çalışır hale getiriyoruz.
              Yüksek hassasiyet gerektiren projelerde teknik performansla görsel
              bütünlüğü aynı kartta buluşturuyoruz.
            </p>
            <div className="stats-row">
              <div><strong>%98</strong><span>Müşteri memnuniyeti</span></div>
              <div><strong>7+</strong><span>Yıl deneyim</span></div>
              <div><strong>1000+</strong><span>Mutlu müşteri</span></div>
            </div>
          </motion.div>
        </div>
        <div className="marquee" aria-hidden="true">
          <div>
            <span>HASSASİYET</span><i>✦</i><span>HIZ</span><i>✦</i><span>GÜVENİLİRLİK</span><i>✦</i>
            <span>HASSASİYET</span><i>✦</i><span>HIZ</span><i>✦</i><span>GÜVENİLİRLİK</span><i>✦</i>
          </div>
        </div>
      </section>

      <section className="services circuit-section circuit-section--light" id="services">
        <SectionCircuit alternate />
        <div className="services-kicker">
          <div className="section-index">YETENEKLER</div>
          <span>SEMİKON / CAPABILITIES / 2026</span>
        </div>
        <div className="services-editorial-head">
          <h2>Fikirden karta.<br /><em>Karttan ürüne.</em></h2>
          <p>Donanım geliştirme sürecini bölmeden; tasarım, doğrulama ve üretimi aynı mühendislik disiplini altında yönetiyoruz.</p>
        </div>
        <div className="service-grid">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article className={`service-card service-card--${service.no}`} key={service.no}>
                <div className="service-card-top">
                  <Icon strokeWidth={1.2} />
                </div>
                <small>{service.label}</small>
                <h3>{service.title}</h3>
                <p>{service.copy}</p>
                <div className="service-card-foot">
                  <span>HİZMET DETAYI</span>
                  <ArrowDownRight />
                </div>
                <b className="service-card-letter" aria-hidden="true">{service.title.charAt(0)}</b>
              </article>
            );
          })}
        </div>
      </section>

      <EngineeringGallery />

      <section className="process circuit-section" id="process">
        <SectionCircuit />
        <div className="process-glow" aria-hidden="true" />
        <div className="section-index">FİKİRDEN ÜRÜNE</div>
        <div className="process-intro">
          <h2>Bir elektrik<br /><span>ürüne dönüşürken.</span></h2>
          <p>Her başarılı ürün doğru mühendislik süreciyle başlar. Sinyali adım adım takip edin.</p>
        </div>
        <div className="stage-line">
          {stages.map(([, title, copy], index) => (
            <article className="stage" key={title}>
              <div className="stage-node">
                {index === 0 && <i className="stage-pulse" />}
              </div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="quality circuit-section circuit-section--light">
        <SectionCircuit alternate />
        <div className="quality-panel">
          <div className="quality-chip" aria-hidden="true">
            <span>SEM</span><i /><i /><i /><i />
          </div>
          <div>
            <div className="section-index">MÜHENDİSLİK STANDARDI</div>
            <h2>Milimetrenin<br />ötesinde düşünürüz.</h2>
            <p>Kalite, süreklilik ve güvenlik; tasarladığımız her devrenin değişmez üç bileşeni.</p>
          </div>
          <div className="quality-metrics">
            <div><span>Katman</span><strong>1—32</strong></div>
            <div><span>Sinyal</span><strong>ANALOG / DİJİTAL</strong></div>
            <div><span>Çıktı</span><strong>ÜRETİME HAZIR</strong></div>
          </div>
        </div>
      </section>

      <section className="faq circuit-section">
        <SectionCircuit />
        <div>
          <div className="section-index">MERAK ETTİKLERİNİZ</div>
          <h2>Siz sorun.<br /><em>Biz cevaplayalım.</em></h2>
          <Zap className="faq-bolt" />
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary>{question}<ChevronDown /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="contact circuit-section circuit-section--yellow" id="contact">
        <SectionCircuit alternate />
        <div className="contact-noise" aria-hidden="true" />
        <div className="section-index">BAĞLANTI KURUN</div>
        <div className="contact-headline">
          <span>FİKRİNİZ</span>
          <strong>DEVREYE GİRSİN.</strong>
        </div>
        <a className="contact-cta" href="mailto:info@semikon.com.tr?subject=Elektronik%20Proje%20Talebi">
          <span>PROJENİZİ ANLATIN</span>
          <ArrowDownRight />
        </a>
        <div className="contact-grid">
          <a href="tel:+905365914255"><Phone /><span>Telefon</span><strong>0 (536) 591 42 55</strong></a>
          <a href="mailto:info@semikon.com.tr"><Mail /><span>E-posta</span><strong>info@semikon.com.tr</strong></a>
          <a href="https://maps.google.com/?q=Fevziçakmak+10560+Sk+No+30+Karatay+Konya" target="_blank" rel="noreferrer"><MapPin /><span>Atölye</span><strong>Fevziçakmak, Karatay / Konya</strong></a>
        </div>
      </section>

      <footer>
        <img src="/assets/semikon-logo.png" alt="Semikon Elektronik" />
        <p>Elektronik projelerinize güvenilir ve hızlı çözümler.</p>
        <div>
          <span>© 2026 SEMİKON ELEKTRONİK</span>
          <a href="https://poly.pizza/m/P9UqSmFWRC" target="_blank" rel="noreferrer">PCB model reference · CC0</a>
        </div>
      </footer>
    </main>
  );
}
