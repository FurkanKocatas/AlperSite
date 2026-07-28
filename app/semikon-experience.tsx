"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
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

export default function SemikonExperience() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const assemblyProgress = useTransform(scrollYProgress, [0.08, 0.56], [0, 1], { clamp: true });

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), 950);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main>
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
            <span>0{i + 1}</span>{item}
          </a>
        ))}
      </div>

      <div className="journey-canvas" aria-hidden="true">
        <PCBExperience scrollProgress={scrollYProgress} />
      </div>
      <div className="journey-status" aria-hidden="true">
        <span>BOARD ASSEMBLY</span>
        <div><motion.i style={{ scaleX: assemblyProgress }} /></div>
        <strong>SCROLL-LINKED</strong>
      </div>

      <section className="hero" id="top">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-vignette" aria-hidden="true" />
        <div className="hero-copy">
          <motion.div
            className="eyebrow"
            initial={{ opacity: 0, y: 12 }}
            animate={loaded ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.25 }}
          >
            <span className="live-dot" />
            KONYA · ELEKTRONİK MÜHENDİSLİK
          </motion.div>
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
              <span>TEKLİF ALIN</span>
              <ArrowRight size={19} />
            </a>
          </motion.div>
        </div>

        <div className="signal-card signal-card--top">
          <span>PROCESSOR</span><strong>SEM—X1 ONLINE</strong><i />
        </div>
        <div className="signal-card signal-card--bottom">
          <span>CURRENT FLOW</span><strong>CORE → EDGE</strong><i />
        </div>
        <div className="interaction-hint">
          <span>MOVE</span><i>/</i><span>TAP TO ENERGIZE</span>
        </div>
        <a className="scroll-cue" href="#about">
          <span>KEŞFET</span>
          <div><i /></div>
        </a>
      </section>

      <section className="manifesto" id="about">
        <div className="section-index">/ 01 — BİZ KİMİZ</div>
        <div className="manifesto-layout">
          <div className="manifesto-title">
            <span>Biz sadece</span>
            <strong>devre çizmiyoruz.</strong>
          </div>
          <div className="manifesto-copy">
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
          </div>
        </div>
        <div className="marquee" aria-hidden="true">
          <div>
            <span>HASSASİYET</span><i>✦</i><span>HIZ</span><i>✦</i><span>GÜVENİLİRLİK</span><i>✦</i>
            <span>HASSASİYET</span><i>✦</i><span>HIZ</span><i>✦</i><span>GÜVENİLİRLİK</span><i>✦</i>
          </div>
        </div>
      </section>

      <section className="services" id="services">
        <div className="section-heading">
          <div className="section-index">/ 02 — YETENEKLER</div>
          <h2>Elektroniğin her<br />katmanında <em>biz varız.</em></h2>
        </div>
        <div className="service-list">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article className="service-item" key={service.no}>
                <span className="service-no">{service.no}</span>
                <div className="service-icon"><Icon strokeWidth={1.3} /></div>
                <div className="service-name">
                  <small>{service.label}</small>
                  <h3>{service.title}</h3>
                </div>
                <p>{service.copy}</p>
                <div className="service-arrow"><ArrowDownRight /></div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="process" id="process">
        <div className="process-glow" aria-hidden="true" />
        <div className="section-index">/ 03 — FİKİRDEN ÜRÜNE</div>
        <div className="process-showcase">
          <div className="process-intro">
            <h2>Bir elektrik<br /><span>ürüne dönüşürken.</span></h2>
            <p>Her başarılı ürün doğru mühendislik süreciyle başlar. Sinyali adım adım takip edin.</p>
          </div>
          <div className="process-dock" aria-hidden="true">
            <span className="dock-corner dock-corner--a" />
            <span className="dock-corner dock-corner--b" />
            <span className="dock-corner dock-corner--c" />
            <span className="dock-corner dock-corner--d" />
            <div className="dock-target"><i /><i /></div>
            <div className="dock-status">
              <span>ASSEMBLY</span><strong>100%</strong>
              <span>DFM</span><strong>VERIFIED</strong>
              <span>ROUTING</span><strong>COMPLETE</strong>
            </div>
          </div>
        </div>
        <div className="stage-line">
          {stages.map(([no, title, copy], index) => (
            <article className="stage" key={no}>
              <div className="stage-node">
                <span>{no}</span>
                {index === 0 && <i className="stage-pulse" />}
              </div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="quality">
        <div className="quality-panel">
          <div className="quality-chip" aria-hidden="true">
            <span>SEM</span><i /><i /><i /><i />
          </div>
          <div>
            <div className="section-index">/ 04 — MÜHENDİSLİK STANDARDI</div>
            <h2>Milimetrenin<br />ötesinde düşünürüz.</h2>
            <p>Kalite, süreklilik ve güvenlik; tasarladığımız her devrenin değişmez üç bileşeni.</p>
          </div>
          <div className="quality-metrics">
            <div><span>Katman</span><strong>01—32</strong></div>
            <div><span>Sinyal</span><strong>ANALOG / DİJİTAL</strong></div>
            <div><span>Çıktı</span><strong>ÜRETİME HAZIR</strong></div>
          </div>
        </div>
      </section>

      <section className="faq">
        <div>
          <div className="section-index">/ 05 — MERAK ETTİKLERİNİZ</div>
          <h2>Siz sorun.<br /><em>Biz cevaplayalım.</em></h2>
          <Zap className="faq-bolt" />
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary><span>0{index + 1}</span>{question}<ChevronDown /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="contact" id="contact">
        <div className="contact-noise" aria-hidden="true" />
        <div className="section-index">/ 06 — BAĞLANTI KURUN</div>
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
