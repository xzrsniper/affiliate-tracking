import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, ArrowRight } from 'lucide-react';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import '../styles/art-direction.css';

/**
 * LEHKO — ART DIRECTION 4.0 (Style Board)
 * Isolated visual-language presentation at /home-preview/art-direction.
 * Does NOT touch the production homepage or A/B/C/D.
 */

const SWATCHES = [
  { name: 'Paper', hex: '#F2F0E9', var: '--lad-bg' },
  { name: 'Ink', hex: '#16151F', var: '--lad-ink' },
  { name: 'Lehko Purple', hex: '#6657E8', var: '--lad-purple' },
  { name: 'Purple Soft', hex: '#ECE9FB', var: '--lad-purple-soft' }
];

const SOURCES = [
  { name: 'Instagram', pct: 100, val: '2,344' },
  { name: 'Telegram', pct: 68, val: '1,590' },
  { name: 'Google', pct: 38, val: '887' }
];

export default function ArtDirection() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';

  useEffect(() => {
    document.title = 'Lehko — Art Direction 4.0';
  }, []);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.lad-motion, .lad-trans'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.2 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="lad">
      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <div className="lad-bar">
        <div className="lad-wrap">
          <div className="lad-bar__inner">
            <span className="lad-bar__brand">
              <span className="lad-bar__mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 16 L9 11 L13 14 L20 6" />
                  <circle cx="20" cy="6" r="1.6" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <span className="lad-bar__name">Lehko</span>
            </span>
            <span className="lad-bar__label">Art Direction 4.0 · Style Board</span>
            <div className="lad-bar__actions">
              <button type="button" className="lad-lang-btn" onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')} aria-label={isUk ? 'English' : 'Українська'}>
                {isUk ? 'EN' : 'УКР'}
              </button>
              <button type="button" className="lad-icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}>
                {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Cover ────────────────────────────────────────────────────────── */}
      <section className="lad-cover">
        <div className="lad-wrap">
          <span className="lad-cover__eyebrow">Lehko · Visual language</span>
          <h1 className="lad-cover__title">
            Трафік,<br />який стає <em>грошима</em>.
          </h1>
          <div className="lad-cover__meta">
            <span>Art direction <b>4.0</b></span>
            <span>Character <b>Quiet authority</b></span>
            <span>Signal <b>Lehko Purple</b></span>
            <span>Type <b>Bricolage · Archivo · Mono</b></span>
          </div>
        </div>
      </section>

      {/* ── 01 — Brand atmosphere ────────────────────────────────────────── */}
      <section className="lad-board">
        <div className="lad-wrap">
          <div className="lad-board__head">
            <span className="lad-board__num">01</span>
            <span className="lad-board__title">Brand atmosphere</span>
            <span className="lad-board__rule" aria-hidden="true" />
          </div>

          <div className="lad-swatches">
            {SWATCHES.map((s) => (
              <div key={s.name} className="lad-swatch">
                <div className="lad-swatch__chip" style={{ background: `var(${s.var})`, borderBottom: '1px solid var(--lad-line)' }} />
                <div className="lad-swatch__meta">
                  <div className="lad-swatch__name">{s.name}</div>
                  <div className="lad-swatch__hex">{s.hex}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="lad-character">
            <p className="lad-character__lead">
              Спокійна впевненість. Точність. Редакційна ясність. Lehko не кричить — він показує.
            </p>
            <ul className="lad-character__list">
              <li className="lad-character__item"><b>Характер</b> — тиха авторитетність, преміальна стриманість.</li>
              <li className="lad-character__item"><b>Відчуття</b> — серйозний, добре зроблений інструмент для грошей.</li>
              <li className="lad-character__item"><b>Відмінність</b> — редакційна композиція + приборна точність, а не SaaS-картки.</li>
              <li className="lad-character__item"><b>Фіолетовий</b> — сигнал, активний стан, ключове число. Ніколи — заливка.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── 02 — Typography specimen ─────────────────────────────────────── */}
      <section className="lad-board">
        <div className="lad-wrap">
          <div className="lad-board__head">
            <span className="lad-board__num">02</span>
            <span className="lad-board__title">Typography specimen</span>
            <span className="lad-board__rule" aria-hidden="true" />
          </div>

          <div className="lad-type">
            <div className="lad-type__row">
              <span className="lad-type__label">Display · Bricolage Grotesque</span>
              <p className="lad-type__display">
                Бачите кліки.<br />Але чи бачите ви <em>прибуток</em>?
              </p>
            </div>
            <div className="lad-type__row">
              <span className="lad-type__label">Heading</span>
              <p className="lad-type__h2">Один інструмент замість п'яти звітів</p>
            </div>
            <div className="lad-type__row">
              <span className="lad-type__label">Body · Archivo</span>
              <p className="lad-type__body">
                Lehko показує, звідки приходить трафік, які джерела дають конверсії та скільки доходу вони приносять. Один рядок коду — і весь шлях від кліку до грошей стає видимим.
              </p>
            </div>
            <div className="lad-type__row">
              <span className="lad-type__label">Numbers · tabular</span>
              <p className="lad-type__num">$2,140 <em>·</em> 4,821 <em>·</em> 312</p>
            </div>
            <div className="lad-type__row">
              <span className="lad-type__label">Mono · JetBrains Mono</span>
              <p className="lad-type__mono">CLICK → CONVERSION → REVENUE · CR 6.5% · /r/ig-story-jul</p>
            </div>
            <div className="lad-type__row">
              <span className="lad-type__label">Labels</span>
              <div className="lad-type__labelrow">
                <span className="lad-tag">Traffic sources</span>
                <span className="lad-tag">Attribution</span>
                <span className="lad-tag">Tracking links</span>
                <span className="lad-tag">UTM builder</span>
                <span className="lad-tag">Revenue</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 03 — Composition specimen ────────────────────────────────────── */}
      <section className="lad-board">
        <div className="lad-wrap">
          <div className="lad-board__head">
            <span className="lad-board__num">03</span>
            <span className="lad-board__title">Composition specimen</span>
            <span className="lad-board__rule" aria-hidden="true" />
          </div>

          <div className="lad-comp">
            <div className="lad-comp__cell">
              <div className="lad-comp__k">A · Asymmetric editorial spread</div>
              <div className="lad-spread">
                <h3 className="lad-spread__title">Трафік — це не <em>гроші</em>. Поки ви не бачите шлях.</h3>
                <p className="lad-spread__aside">
                  Асиметрична сітка: великий заголовок займає більшу частину, а вузька колонка-виноска тримає контекст. Ніяких карток — лише типографіка, лінійки та простір.
                </p>
              </div>
            </div>

            <div className="lad-comp__cell">
              <div className="lad-comp__k">B · Full-bleed data plate</div>
              <div className="lad-plate">
                <div className="lad-plate__cell">
                  <div className="lad-plate__k">Clicks</div>
                  <div className="lad-plate__v">4,821</div>
                </div>
                <div className="lad-plate__cell">
                  <div className="lad-plate__k">Conversions</div>
                  <div className="lad-plate__v">312</div>
                </div>
                <div className="lad-plate__cell lad-plate__cell--accent">
                  <div className="lad-plate__k">Revenue</div>
                  <div className="lad-plate__v">$2,140</div>
                </div>
              </div>
            </div>

            <div className="lad-comp__cell">
              <div className="lad-comp__k">C · Numbered section</div>
              <div className="lad-numsec">
                <div className="lad-numsec__row"><span className="lad-numsec__n">01</span><span className="lad-numsec__t">Джерела трафіку</span></div>
                <div className="lad-numsec__row"><span className="lad-numsec__n">02</span><span className="lad-numsec__t">Кліки та конверсії</span></div>
                <div className="lad-numsec__row"><span className="lad-numsec__n">03</span><span className="lad-numsec__t">Дохід і атрибуція</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 04 — Product specimen ────────────────────────────────────────── */}
      <section className="lad-board">
        <div className="lad-wrap">
          <div className="lad-board__head">
            <span className="lad-board__num">04</span>
            <span className="lad-board__title">Product specimen</span>
            <span className="lad-board__rule" aria-hidden="true" />
          </div>

          <div className="lad-prod">
            <div className="lad-prod__cell">
              <div className="lad-prod__k">Traffic sources · 7 днів</div>
              <div className="lad-sources">
                {SOURCES.map((s) => (
                  <div key={s.name} className="lad-source">
                    <span className="lad-source__name">{s.name}</span>
                    <span className="lad-source__bar"><i style={{ width: `${s.pct}%` }} /></span>
                    <span className="lad-source__val">{s.val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lad-prod__cell">
              <div className="lad-prod__k">Tracking link</div>
              <p className="lad-link">
                <b>go.lehko.space</b>/<span className="lad-link__sig">r</span>/ig-story-jul<br />
                <span className="lad-link__sig">→</span> shop.example.com?ref=<b>ig-story-jul</b>
              </p>
            </div>

            <div className="lad-prod__cell">
              <div className="lad-prod__k">Revenue · resolved</div>
              <div className="lad-rev">$2,140</div>
            </div>

            <div className="lad-prod__cell">
              <div className="lad-prod__k">Attribution</div>
              <p className="lad-type__mono">CLICK → CONVERSION → REVENUE</p>
              <p className="lad-type__body" style={{ marginTop: '14px', fontSize: '0.9375rem' }}>
                Кожен клік отримує джерело, кожна конверсія — суму. Ви бачите, який канал приніс кожну гривню.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 05 — Motion specimen ─────────────────────────────────────────── */}
      <section className="lad-board">
        <div className="lad-wrap">
          <div className="lad-board__head">
            <span className="lad-board__num">05</span>
            <span className="lad-board__title">Motion specimen</span>
            <span className="lad-board__rule" aria-hidden="true" />
          </div>

          <div className="lad-motion">
            <div className="lad-motion__cell">
              <div className="lad-motion__k">Demo 01</div>
              <div className="lad-motion__title">Значення доходу проявляється</div>
              <div className="lad-motion__stage">
                <div className="lad-demo-num">$2,140</div>
                <div className="lad-demo-num__sub">Revenue · resolved</div>
              </div>
            </div>

            <div className="lad-motion__cell">
              <div className="lad-motion__k">Demo 02</div>
              <div className="lad-motion__title">Сигнал малює шлях</div>
              <div className="lad-motion__stage">
                <svg className="lad-demo-signal" viewBox="0 0 400 120" aria-hidden="true" focusable="false">
                  <path className="lad-demo-signal__ghost" d="M0,90 H400" />
                  <path
                    className="lad-demo-signal__line"
                    pathLength="1"
                    d="M0,90 L40,60 L80,96 L120,44 L160,80 L200,36 L240,64 L280,28 L320,48 L360,20 L400,30"
                  />
                  <circle className="lad-demo-signal__node" cx="400" cy="30" r="5" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 06 — Section transition ──────────────────────────────────────── */}
      <section className="lad-board">
        <div className="lad-wrap">
          <div className="lad-board__head">
            <span className="lad-board__num">06</span>
            <span className="lad-board__title">Section transition</span>
            <span className="lad-board__rule" aria-hidden="true" />
          </div>
        </div>

        <div className="lad-trans">
          <div className="lad-trans__a">
            <div className="lad-wrap">
              <h3 className="lad-trans__a-title">Світла секція — факти й дані.</h3>
            </div>
          </div>
          <div className="lad-trans__seam" aria-hidden="true" />
          <div className="lad-trans__b">
            <div className="lad-wrap">
              <h3 className="lad-trans__b-title">Темна секція — <em>висновок</em> і дія.</h3>
            </div>
          </div>
        </div>
      </section>

      {/* ── 07 — Mobile specimen ─────────────────────────────────────────── */}
      <section className="lad-board">
        <div className="lad-wrap">
          <div className="lad-board__head">
            <span className="lad-board__num">07</span>
            <span className="lad-board__title">Mobile specimen</span>
            <span className="lad-board__rule" aria-hidden="true" />
          </div>

          <div className="lad-mobile">
            <div className="lad-phone">
              <div className="lad-phone__eyebrow">Lehko · Tracking</div>
              <div className="lad-phone__title">Бачите кліки. Але чи бачите ви <em>прибуток</em>?</div>
              <p className="lad-phone__sub">Lehko показує, звідки приходить трафік, які джерела дають конверсії та скільки доходу вони приносять.</p>
              <Link to="/login?register=true" className="lad-phone__cta">
                Почати безкоштовно
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <div className="lad-phone__plate">
                <div className="lad-phone__row"><span>Clicks</span><b>4,821</b></div>
                <div className="lad-phone__row"><span>Conversions</span><b>312</b></div>
                <div className="lad-phone__row lad-phone__row--accent"><span>Revenue</span><b>$2,140</b></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
