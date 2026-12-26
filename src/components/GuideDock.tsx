"use client";

import { Sparkles, X } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const loadChat = () => import("./PortfolioChat").then(m => m.PortfolioChat);
const PortfolioChat = dynamic(loadChat, {
  ssr: false,
  loading: () => <div className="guide-loading" role="status" aria-label="Opening the guide"><span /><span /><span /></div>,
});

/** A native modal handles focus trapping, inert background and the Escape key. */
export function GuideDock() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);

  const show = useCallback((source?: Element | null) => {
    const el = dialog.current;
    if (!el || el.open) return;
    // Animate from the actual button, including when the sticky launcher is hidden.
    const box = source?.getBoundingClientRect();
    if (box && box.width < window.innerWidth) {
      el.style.setProperty("--from-x", (box.left + box.width / 2 - window.innerWidth / 2) * .36 + "px");
      el.style.setProperty("--from-y", (box.top + box.height / 2 - window.innerHeight / 2) * .36 + "px");
    } else {
      el.style.removeProperty("--from-x");
      el.style.removeProperty("--from-y");
    }
    setLoaded(true);
    setOpen(true);
    el.showModal();
  }, []);

  useEffect(() => {
    if (!open || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const panel = dialog.current!;
    const resize = () => {
      panel.style.setProperty("--guide-viewport", viewport.height + "px");
      panel.toggleAttribute("data-compact", viewport.height < 480);
      panel.toggleAttribute("data-short", viewport.height < 280);
      const keyboard = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      panel.style.setProperty("--keyboard", keyboard + "px");
    };
    resize();
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", resize);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", resize);
      panel.style.removeProperty("--guide-viewport");
      panel.style.removeProperty("--keyboard");
      panel.removeAttribute("data-compact");
      panel.removeAttribute("data-short");
    };
  }, [open]);

  useEffect(() => {
    const button = trigger.current;
    const intro = document.querySelector(".intro-links");
    if (!button) return;
    // Keep a single launcher available as the introduction scrolls away.
    const observer = new IntersectionObserver(([entry]) => {
      button.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
    }, { rootMargin: "-80px 0px 0px" });
    button.hidden = Boolean(intro);
    if (intro) observer.observe(intro);
    const primary = intro?.querySelector(".ask-action");
    const prefetch = () => { void loadChat().catch(() => {}); };
    primary?.addEventListener("pointerenter", prefetch, { once: true });
    primary?.addEventListener("focus", prefetch, { once: true });
    button.addEventListener("pointerenter", prefetch, { once: true });
    button.addEventListener("focus", prefetch, { once: true });
    const fromHash = () => {
      if (location.hash !== "#ask-mitchel") return;
      history.replaceState(history.state, "", location.pathname + location.search);
      show();
    };
    const onClick = (event: MouseEvent) => {
      const origin = event.target instanceof Element && event.target.closest('a[href="#ask-mitchel"]');
      if (origin) {
        event.preventDefault();
        show(origin);
      }
    };
    fromHash();
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", fromHash);
    return () => {
      observer.disconnect();
      primary?.removeEventListener("pointerenter", prefetch);
      primary?.removeEventListener("focus", prefetch);
      button.removeEventListener("pointerenter", prefetch);
      button.removeEventListener("focus", prefetch);
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [pathname, show]);

  return (
    <>
      <button ref={trigger} type="button" className="guide-trigger" title="Ask about Mitchel" hidden={pathname === "/"}
        aria-haspopup="dialog" aria-label="Ask about Mitchel" onClick={e => show(e.currentTarget)}>
        <Sparkles size={17} aria-hidden="true" /><span>Ask<span className="guide-long"> about Mitchel</span></span>
      </button>
      <dialog id="ask-mitchel" ref={dialog} aria-labelledby="guide-title" className="guide-dialog"
        onClose={() => setOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget || (event.target instanceof Element && event.target.closest("a[href]"))) {
            dialog.current?.close();
          }
        }}>
        <div className="guide-shell">
          <div className="guide-header">
            <span className="guide-emblem" aria-hidden="true"><Sparkles size={23} /></span>
            <div>
              <h2 id="guide-title">Ask about Mitchel</h2>
              <p>AI guide to the portfolio</p>
            </div>
            <button type="button" className="guide-close" aria-label="Close guide" onClick={() => dialog.current?.close()}>
              <X size={21} aria-hidden="true" />
            </button>
          </div>
          {loaded && <PortfolioChat active={open} />}
        </div>
      </dialog>
    </>
  );
}
