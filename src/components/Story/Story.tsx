import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Story.css'
import { asset } from '../../lib/asset'
import { siteConfig } from '../../lib/siteConfig'
import { trackAnalyticsGoal } from '../Consent/analytics'

gsap.registerPlugin(ScrollTrigger)

const A = asset('/assets/story')
const G = asset('/assets/pricing2')

const LIST_3 = [
  'Можно с нуля, даже если ещё не выбрал направление',
  'Доступ на 12 месяцев.',
  'Наставники, разборы и сообщество.',
  'Образовательная лицензия и договор.',
]

const LIST_4 = ['Доступ после оплаты', 'Первый платёж по рассрочке — через 30 дней.', 'Личная работа с наставниками в чате и на ежедневных прямых эфирах']

/** How far each card narrows / dims once 1, 2 or 3 cards lie on top of it. */
const SCALE = [1, 0.92, 0.89, 0.86]
const SHADE = [0, 0.6, 0.75, 0.85]
/** After the last card has landed the stack settles: every card narrows to ~0.9 (1315px) as in the footer frame. */
const SETTLE = [0.86, 0.88, 0.9, 0.9]

// Figma 542:6319. Same mechanic as the Platform block: the section pins and every next card slides up
// onto the previous one, while the cards below narrow and dim. Mobile: cards just stack.
export function Story() {
  const sectionRef = useRef<HTMLElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const shadeRefs = useRef<(HTMLDivElement | null)[]>([])

  useLayoutEffect(() => {
    const section = sectionRef.current
    const stack = stackRef.current
    const cards = cardRefs.current.filter(Boolean) as HTMLElement[]
    const shades = shadeRefs.current.filter(Boolean) as HTMLDivElement[]
    if (!section || !stack || cards.length < 2) return

    const mm = gsap.matchMedia()
    // On computers the section is pinned by ScrollTrigger. On touch screens (iPad sideways) a fixed pin lags behind the
    // native scroll and the cards fly over the neighbouring blocks, so there the section is made tall and the stack
    // sticks inside it with plain CSS (`position: sticky`), ScrollTrigger only reads the progress.
    const build = (sticky: boolean) => {
      gsap.set(cards, { transformOrigin: '50% 0%' })
      const steps = cards.length - 1
      const distance = () => Math.round(window.innerHeight * 0.815 * (steps * 1.15 + 1.35))
      if (sticky) {
        section.classList.add('is-sticky')
        section.style.setProperty('--sy-dist', `${distance()}px`)
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: !sticky,
          scrub: sticky ? true : 0.5,
          anticipatePin: sticky ? 0 : 1,
          invalidateOnRefresh: true,
          onRefreshInit: () => {
            if (sticky) section.style.setProperty('--sy-dist', `${distance()}px`)
          },
        },
      })
      for (let i = 1; i <= steps; i++) {
        const at = (i - 1) * 1.15
        tl.fromTo(cards[i], { y: () => window.innerHeight }, { y: 0, ease: 'none', duration: 1 }, at)
        for (let j = 0; j < i; j++) {
          const depth = i - j
          tl.fromTo(cards[j], { scale: SCALE[depth - 1] }, { scale: SCALE[depth], ease: 'none', duration: 1 }, at)
          if (shades[j]) {
            tl.fromTo(shades[j], { opacity: SHADE[depth - 1] }, { opacity: SHADE[depth], ease: 'none', duration: 1 }, at)
          }
        }
      }
      // Settle: the stack narrows and the page goes light for the footer.
      const end = steps * 1.15 + 0.15
      tl.to(section, { backgroundColor: '#f4f4f4', ease: 'none', duration: 1 }, end)
      cards.forEach((c, i) => tl.to(c, { scale: SETTLE[i], ease: 'none', duration: 1 }, end))
      // The stack sinks until the last card rests on the bottom edge of the section, so the footer starts right under it.
      tl.to(
        stack,
        {
          y: () => {
            const u = stack.offsetWidth / 1464
            return Math.max(0, (sticky ? stack.offsetHeight : section.offsetHeight) / 2 - 213.6 * u)
          },
          ease: 'none',
          duration: 1,
        },
        end,
      )
      tl.to({}, { duration: 0.2 })
      return () => {
        section.classList.remove('is-sticky')
        section.style.removeProperty('--sy-dist')
      }
    }
    mm.add('(min-width: 1101px) and (not (pointer: coarse))', () => build(false))
    mm.add('(min-width: 1101px) and (pointer: coarse)', () => build(true))
    return () => mm.revert()
  }, [])

  const card = (i: number) => ({
    ref: (el: HTMLElement | null) => {
      cardRefs.current[i] = el
    },
  })
  const shade = (i: number) => (
    <div
      className="sy-shade"
      ref={(el) => {
        shadeRefs.current[i] = el
      }}
    />
  )

  return (
    <section className="sy" id="story" ref={sectionRef}>
      <div className="sy-stack" ref={stackRef}>
        {/* 1 */}
        <article className="sy-card" {...card(0)}>
          <div className="sy-photo">
            <img src={`${A}/s1.jpg`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="sy-text">
            <div className="sy-top">
              <h2 className="sy-heading">
                Перемены не требуют уходить{' '}
                <br />
                в никуда
              </h2>
              <p className="sy-lead">
                Осваивай новое дело параллельно с работой. Когда начнёшь зарабатывать в интернете, сам решишь, уходить или нет.
              </p>
            </div>
            <div className="sy-steps">
              <div className="sy-step">
                <p className="sy-n">Шаг 1</p>
                <p className="sy-t">
                  Не увольняйся. Начни параллельно{' '}
                  <br />с основной работой.
                </p>
              </div>
              <div className="sy-step">
                <p className="sy-n">Шаг 2</p>
                <p className="sy-t">
                  Выбери направление, найди первых клиентов и заработай. А после решишь, уходить ли из найма.
                </p>
              </div>
            </div>
          </div>
          {shade(0)}
        </article>

        {/* 2 */}
        <article className="sy-card" {...card(1)}>
          <div className="sy-photo">
            <img src={`${A}/s2.jpg`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="sy-text">
            <h2 className="sy-heading">
              Легендариум даёт то,{' '}
              <br />
              чего не хватает{' '}
              <br />в одиночку:
            </h2>
            <div className="sy-badges">
              <div className="sy-col">
                <Badge n={1} d={1} text="Маршрут" />
                <Badge n={2} d={3} text="Разборы наставников" />
              </div>
              <div className="sy-col">
                <Badge n={3} d={2} text="Практику" />
                <Badge n={4} d={4} text="Сильное окружение" />
              </div>
            </div>
          </div>
          {shade(1)}
        </article>

        {/* 3 */}
        <article className="sy-card" {...card(2)}>
          <div className="sy-photo">
            <img src={`${A}/s3.jpg`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="sy-text">
            <h2 className="sy-heading sy-heading--semi">
              12+ направлений, которые{' '}
              <br />
              помогают друг другу
            </h2>
            <ol className="sy-list">
              {LIST_3.map((t, i) => (
                <li key={t}>
                  <span className="sy-n">{i + 1}</span>
                  <span className="sy-t">{t}</span>
                </li>
              ))}
            </ol>
            <Widget />
          </div>
          {shade(2)}
        </article>

        {/* 4 */}
        <article className="sy-card" {...card(3)}>
          <div className="sy-photo">
            <img src={`${A}/s4.jpg`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="sy-text">
            <h2 className="sy-heading sy-heading--tall">
              Будь среди тех, кто{' '}
              <br />
              делает тебя сильнее!
            </h2>
            <div className="sy-list-wrap">
              <ol className="sy-list">
                {LIST_4.map((t, i) => (
                  <li key={t}>
                    <span className="sy-n">{i + 1}</span>
                    <span className="sy-t">{t}</span>
                  </li>
                ))}
              </ol>
              <a className="sy-go" href="#pricing">
                <img src={`${A}/disc.svg`} alt="" />
                <span>
                  Выйти из{' '}
                  <br />
                  матрицы
                </span>
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

// n: цифра на мобилке (в колонку, 1-2-3-4); d: цифра на десктопе (в макете там нумерация идёт по строкам).
function Badge({ n, d, text }: { n: number; d: number; text: string }) {
  return (
    <div className="sy-badge">
      <span className="sy-num">
        <img className="sy-nd" src={`${A}/d${d}.png`} alt="" />
        <img className="sy-nm" src={`${A}/d${n}.png`} alt="" />
      </span>
      <span className="sy-bt">{text}</span>
    </div>
  )
}

// The mini "Легенда" plan card inside card 3 (Figma 745:3657): the gold card with the proof line and the access button.
function Widget() {
  return (
    <div className="sy-widget">
      <div className="sy-wcard">
        <div className="sy-gold" aria-hidden="true">
          <img src={`${A}/widget-gold.jpg`} alt="" />
        </div>
        <div className="sy-w-head">
          <p className="sy-w-name">Легенда</p>
        </div>
        <div className="sy-w-boxes">
          <div className="sy-w-box sy-w-proof">
            <img src={`${A}/check.svg`} alt="" />
            <div>
              <p className="sy-w-m">
                87% студентов находят первые заказы{' '}
                <br />в первый месяц
              </p>
              <p className="sy-w-s">Оплачивают рассрочку с заработанных средств.</p>
            </div>
          </div>
        </div>
      </div>
      <a
        className="sy-wbtn"
        href={siteConfig.enrollment.legend}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackAnalyticsGoal('tariff_legend_click')}
      >
        <span className="sy-gold" aria-hidden="true">
          <img src={`${G}/gold.jpg`} alt="" className="sy-gold-btn" />
        </span>
        <span className="sy-wbtn-text">Получить доступ</span>
      </a>
    </div>
  )
}
