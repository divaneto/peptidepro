"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef } from "react"

/** [left %, bottom %, size px, white alpha] for each bubble. */
const BUBBLES: [number, number, number, number][] = [
  [12, 16, 7, 0.34],
  [21, 26, 12, 0.22],
  [29, 11, 5, 0.44],
  [38, 22, 10, 0.5],
  [45, 10, 8, 0.38],
  [52, 14, 6, 0.45],
  [56, 30, 5, 0.5],
  [61, 26, 14, 0.28],
  [68, 13, 9, 0.36],
  [74, 24, 6, 0.42],
  [80, 9, 11, 0.24],
  [86, 20, 5, 0.46],
  [33, 33, 4, 0.5],
  [64, 36, 4, 0.48],
]
const PEELED_RADIUS = "0 0 46% 46% / 0 0 18.88vh 18.88vh"
const LOGO = "/img/logo-icon.webp"
const PEEL_MS = 620
const SWEEP_MS = 300

function readSession(key: string) {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}
function removeSession(key: string) {
  try {
    window.sessionStorage.removeItem(key)
  } catch {}
}
function writeSession(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value)
  } catch {}
}

type LoaderState = {
  leaving: boolean
  target: string
  timers: number[]
  release: number
  peel: (delay: number) => void
}

/**
 * Full-screen brand loader + page-transition wipe (live bundle module 322).
 * First visit in a tab: logo, shine and bubbles intro, then the panel peels away.
 * Later internal link clicks: the panel sweeps down, the route is pushed, and it
 * peels away again once the pathname changes.
 */
export function PageLoaderClient() {
  const router = useRouter()
  const pathname = usePathname()
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const edgeRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const shineRef = useRef<HTMLSpanElement>(null)
  const bubblesRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef<LoaderState>({
    leaving: false,
    target: "",
    timers: [],
    release: 0,
    peel: () => {},
  })

  useEffect(() => {
    const root = rootRef.current!
    const panel = panelRef.current!
    const edge = edgeRef.current!
    const s = stateRef.current
    const html = document.documentElement

    const clearTimers = () => {
      s.timers.forEach((t) => window.clearTimeout(t))
      s.timers = []
    }
    const after = (ms: number, fn: () => void) => {
      s.timers.push(window.setTimeout(fn, ms))
    }
    const hide = () => {
      root.style.display = "none"
      root.style.pointerEvents = "none"
    }
    const peel = (delay: number) => {
      clearTimers()
      after(delay, () => {
        panel.style.willChange = "transform"
        edge.style.willChange = "border-radius"
        panel.style.transition = `transform ${PEEL_MS}ms var(--ease-peel)`
        edge.style.transition = `border-radius ${PEEL_MS}ms var(--ease-peel)`
        edge.style.borderRadius = PEELED_RADIUS
        panel.style.transform = "translateY(-104%)"
        if (bubblesRef.current) bubblesRef.current.style.opacity = "0"
      })
      after(delay + PEEL_MS + 120, () => {
        panel.style.willChange = ""
        edge.style.willChange = ""
        hide()
      })
    }
    s.peel = peel

    const skip = html.getAttribute("data-hpl-loader") === "skip"
    html.removeAttribute("data-hpl-loader")
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hide()
      return
    }

    const seen = readSession("hpl-seen") === "1"
    const wipe = readSession("hpl-wipe") === "1" && !skip
    writeSession("hpl-seen", "1")
    removeSession("hpl-wipe")

    if (wipe) {
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => peel(60)))
    } else if (seen || skip) {
      hide()
    } else {
      after(120, () => {
        markRef.current!.style.opacity = "1"
        markRef.current!.style.transform = "scale(1)"
      })
      after(400, () => {
        shineRef.current!.style.opacity = "1"
        shineRef.current!.style.animation =
          "hpl-load-shine 900ms cubic-bezier(0.42,0,0.28,1) forwards"
      })
      after(760, () => {
        const bubbles = bubblesRef.current!
        bubbles.style.opacity = "1"
        Array.from(bubbles.children).forEach((child, i) => {
          ;(child as HTMLElement).style.animation =
            `hpl-load-bubble ${1400 + (i % 5) * 190}ms cubic-bezier(0.4,0,0.5,1) ${55 * i}ms forwards`
        })
      })
      after(1240, () => {
        markRef.current!.style.opacity = "0"
        markRef.current!.style.transform = "scale(1.04)"
      })
      let introDone = false
      let loaded = document.readyState === "complete"
      let started = false
      const maybePeel = () => {
        if (!started && introDone && loaded) {
          started = true
          peel(0)
        }
      }
      after(1380, () => {
        introDone = true
        maybePeel()
      })
      if (!loaded) {
        const onLoad = () => {
          loaded = true
          maybePeel()
        }
        window.addEventListener("load", onLoad, { once: true })
        after(1800, onLoad)
      }
    }

    const sweepIn = (done: () => void) => {
      if (s.leaving) return
      s.leaving = true
      writeSession("hpl-wipe", "1")
      clearTimers()
      root.style.display = ""
      root.style.pointerEvents = "auto"
      if (markRef.current) markRef.current.style.opacity = "0"
      if (bubblesRef.current) bubblesRef.current.style.opacity = "0"
      panel.style.willChange = "transform"
      edge.style.willChange = "border-radius"
      panel.style.transition = "none"
      edge.style.transition = "none"
      edge.style.borderRadius = PEELED_RADIUS
      panel.style.transform = "translateY(-104%)"
      void panel.offsetHeight
      panel.style.transition = `transform ${SWEEP_MS}ms var(--ease-sweep)`
      edge.style.transition = `border-radius ${SWEEP_MS}ms var(--ease-sweep)`
      edge.style.borderRadius = "0"
      panel.style.transform = "translateY(0)"
      let finished = false
      const onEnd = (ev?: TransitionEvent) => {
        if (ev && ev.propertyName !== "transform") return
        if (finished) return
        finished = true
        panel.removeEventListener("transitionend", onEnd)
        done()
      }
      panel.addEventListener("transitionend", onEnd)
      after(420, () => onEnd())
      window.clearTimeout(s.release)
      s.release = window.setTimeout(() => {
        s.leaving = false
        removeSession("hpl-wipe")
        peel(0)
      }, 5000)
    }

    const internalUrl = (a: HTMLAnchorElement): URL | null => {
      if (a.hasAttribute("download") || a.hasAttribute("data-no-wipe") || (a.target && a.target !== "_self"))
        return null
      let url: URL
      try {
        url = new URL(a.href, window.location.href)
      } catch {
        return null
      }
      return (url.protocol !== "http:" && url.protocol !== "https:") ||
        url.origin !== window.location.origin ||
        url.pathname.startsWith("/admin") ||
        url.pathname.startsWith("/api/") ||
        url.pathname === window.location.pathname
        ? null
        : url
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null | undefined
      if (!a) return
      const url = internalUrl(a)
      if (!url) return
      e.preventDefault()
      const href = url.pathname + url.search + url.hash
      s.target = url.pathname
      sweepIn(() => router.push(href))
    }
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        s.leaving = false
        removeSession("hpl-wipe")
        window.clearTimeout(s.release)
        hide()
      }
    }

    document.addEventListener("click", onClick, true)
    window.addEventListener("pageshow", onPageShow)
    return () => {
      clearTimers()
      window.clearTimeout(s.release)
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("pageshow", onPageShow)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const s = stateRef.current
    if (!s.leaving) return
    s.leaving = false
    removeSession("hpl-wipe")
    window.clearTimeout(s.release)
    if (rootRef.current) rootRef.current.style.pointerEvents = "none"
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => s.peel(60)))
  }, [pathname])

  return (
    <div
      ref={rootRef}
      data-loader="true"
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, zIndex: 9500, pointerEvents: "none", overflow: "hidden" }}
    >
      <div
        ref={panelRef}
        data-loader-panel="true"
        style={{
          position: "absolute",
          left: "-2%",
          right: "-2%",
          top: 0,
          height: "118%",
          transform: "translateY(0)",
          transition: "transform var(--duration-sweep) var(--ease-sweep)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "var(--brand)",
            backgroundImage:
              "radial-gradient(120% 90% at 50% 120%, #6344D9 0%, #4B32A8 46%, #3A2A6B 100%)",
          }}
        />
        <div
          ref={edgeRef}
          data-loader-edge="true"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "24vh",
            backgroundImage: "linear-gradient(to bottom, rgba(75,50,168,0), rgba(75,50,168,1) 30%)",
            borderRadius: 0,
            transition: "border-radius var(--duration-sweep) var(--ease-sweep)",
          }}
        />
      </div>
      <div
        ref={bubblesRef}
        data-loader-bubbles="true"
        style={{ position: "absolute", inset: 0, opacity: 0, transition: "opacity 300ms ease" }}
      >
        {BUBBLES.map(([left, bottom, size, alpha], i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `${left}%`,
              bottom: `${bottom}%`,
              width: size,
              height: size,
              borderRadius: "50%",
              background: `rgba(255,255,255,${alpha})`,
            }}
          />
        ))}
      </div>
      <div
        ref={markRef}
        data-loader-mark="true"
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          opacity: 0,
          transform: "scale(0.94)",
          transition: "opacity 620ms var(--ease-physical),transform 620ms var(--ease-physical)",
        }}
      >
        <div style={{ position: "relative", overflow: "hidden", padding: 6 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={LOGO}
            alt=""
            width={240}
            height={233}
            style={{ height: 74, width: "auto", display: "block", filter: "brightness(0) invert(1)" }}
          />
          <span
            ref={shineRef}
            data-loader-shine="true"
            style={{
              position: "absolute",
              top: 6,
              left: 6,
              width: 76,
              height: 74,
              backgroundImage:
                "linear-gradient(104deg,rgba(255,255,255,0) 38%,rgba(255,255,255,0.92) 50%,rgba(255,255,255,0) 62%)",
              backgroundSize: "300% 100%",
              backgroundPosition: "190% 0",
              backgroundRepeat: "no-repeat",
              WebkitMaskImage: `url(${LOGO})`,
              maskImage: `url(${LOGO})`,
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskPosition: "center",
              opacity: 0,
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default PageLoaderClient
