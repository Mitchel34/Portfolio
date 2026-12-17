"use client";

import { Sparkles, X } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const PortfolioChat = dynamic(() => import("./PortfolioChat").then(m => m.PortfolioChat), {
  ssr: false,
  loading: () => <p className="p-6" role="status">Opening the guide…</p>,
});

/** A native modal handles focus trapping, inert background and the Escape key. */
export function GuideDock() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);

  const show = useCallback(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    // Animate from the actual button, including when the sticky launcher is hidden.
    const box = (document.activeElement ?? trigger.current)?.getBoundingClientRect();
    if (box && box.width < window.innerWidth) {
      el.style.setProperty("--from-x", box.left + box.width / 2 - window.innerWidth / 2 + "px");
      el.style.setProperty("--from-y", box.top + box.height / 2 - window.innerHeight / 2 + "px");
    }
    setLoaded(true);
    setOpen(true);
    el.showModal();
  }, []);

  useEffect(() => {
    const button = trigger.current;
    const intro = document.querySelector(".intro-links");
    if (!button) return;
    // One launcher at a time keeps the chart and mobile page controls unobstructed.
    const observer = new IntersectionObserver(([entry]) => {
      button.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
    }, { rootMargin: "-80px 0px 0px" });
    button.hidden = Boolean(intro);
    if (intro) observer.observe(intro);
    const fromHash = () => {
      if (location.hash !== "#ask-mitchel") return;
      history.replaceState(history.state, "", location.pathname + location.search);
      show();
    };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href="#ask-mitchel"]')) {
        event.preventDefault();
        show();
      }
    };
    fromHash();
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", fromHash);
    return () => {
      observer.disconnect();
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [pathname, show]);

  return (
    <>
      <button ref={trigger} type="button" className="guide-trigger" title="Ask about Mitchel" hidden={pathname === "/"}
        aria-haspopup="dialog" aria-label="Ask about Mitchel" onClick={show}>
        <Sparkles size={17} aria-hidden="true" /><span>Ask<span className="guide-long"> about Mitchel</span></span>
      </button>
      <dialog id="ask-mitchel" ref={dialog} aria-labelledby="guide-title" className="guide-dialog glass"
        onClose={() => setOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget || (event.target instanceof Element && event.target.closest("a[href]"))) {
            dialog.current?.close();
          }
        }}>
        <div className="guide-shell">
          <div className="guide-header">
            <span className="guide-emblem"><Sparkles size={20} aria-hidden="true" /></span>
            <div>
              <h2 id="guide-title">Ask about Mitchel</h2>
              <p>AI guide · Public portfolio</p>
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
