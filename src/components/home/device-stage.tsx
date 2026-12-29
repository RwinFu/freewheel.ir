"use client";

import "./drive.css";
import { useEffect, useRef, useState } from "react";
import {
  Box,
  Boxes,
  Maximize,
  Minimize,
  Minus,
  Plus,
  RotateCcw,
  Play,
  Pause,
  LockKeyhole,
  Move3d,
  Scan,
} from "lucide-react";
import { CALLOUTS } from "@/content/device-media";
import type { createViewer, DriveState } from "./drive-viewer";

export function DeviceStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<ReturnType<typeof createViewer> | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [large, setLarge] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [attempt, retry] = useState(0);
  const [state, set] = useState<DriveState>({
    spread: 0.72,
    playing: false,
    locked: false,
    focus: null,
    reset: 0,
  });
  const current = useRef(state);
  const selected = state.focus === null ? null : CALLOUTS[state.focus];
  useEffect(() => {
    current.current = state;
    viewer.current?.wake();
  }, [state]);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let cancelled = false;
    const fail = () => {
      if (!cancelled) setStatus("failed");
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./drive-viewer")
          .then(({ createViewer }) => {
            if (cancelled) return;
            viewer.current = createViewer(
              el,
              () => current.current,
              (focus) => set((s) => ({ ...s, focus })),
              fail,
            );
            if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
              set((s) => ({ ...s, playing: true }));
            setStatus("ready");
          })
          .catch(fail);
      },
      { rootMargin: "350px" },
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [attempt]);

  useEffect(() => {
    if (!large) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const header = document.querySelector<HTMLElement>(".site-header");
    if (header) header.inert = true;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLarge(false);
      if (e.key === "Tab") {
        const controls = panel.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input, canvas",
        );
        if (!controls?.length) return;
        const first = controls[0],
          last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      if (header) header.inert = false;
      document.body.style.overflow = old;
    };
  }, [large]);

  const reset = () =>
    set((s) => ({
      ...s,
      reset: s.reset + 1,
      focus: null,
      spread: 0.72,
      locked: false,
    }));
  const spread = (value: number) =>
    set((s) => ({ ...s, focus: null, spread: value }));
  return (
    <section id="device" className="drive" aria-labelledby="device-title">
      <div className="drive-inner">
        <div className="drive-heading">
          <div>
            <p>شبیه‌ساز سه‌بعدی نوار نقاله</p>
            <h2 id="device-title">از موتور تا درام</h2>
          </div>
          <span>
            <Move3d size={20} aria-hidden="true" />
            برای چرخاندن بکشید. برای بررسی هر قطعه، روی آن بزنید.
          </span>
        </div>
        <div
          className="drive-panel"
          ref={panel}
          data-large={large}
          role={large ? "dialog" : "group"}
          aria-modal={large || undefined}
          aria-label="مدل سه‌بعدی انتقال قدرت"
          data-lenis-prevent={large ? "" : undefined}
        >
          <div className="drive-top">
            <div className="drive-switch">
              <button
                type="button"
                aria-pressed={state.focus === null && state.spread === 0}
                onClick={() => spread(0)}
              >
                <Box size={17} />
                مونتاژ
              </button>
              <button
                type="button"
                aria-pressed={state.focus === null && state.spread > 0}
                onClick={() => spread(0.85)}
              >
                <Boxes size={17} />
                نمای باز
              </button>
            </div>
            <div className="drive-tools">
              <button
                type="button"
                aria-label="نمای اولیه"
                title="نمای اولیه"
                onClick={reset}
              >
                <RotateCcw />
              </button>
              <button
                type="button"
                aria-label="کوچک‌نمایی"
                onClick={() => viewer.current?.zoomBy(0.8)}
              >
                <Minus />
              </button>
              <button
                type="button"
                aria-label="بزرگ‌نمایی"
                onClick={() => viewer.current?.zoomBy(1.25)}
              >
                <Plus />
              </button>
              <button
                type="button"
                aria-label={large ? "بستن تمام‌صفحه" : "تمام‌صفحه"}
                onClick={() => setLarge(!large)}
              >
                {large ? <Minimize /> : <Maximize />}
              </button>
            </div>
          </div>
          <div className="drive-space">
            <canvas
              key={attempt}
              ref={canvas}
              tabIndex={0}
              aria-label="مدل انتقال قدرت، چرخش با کلیدهای جهت، تغییر اندازه با مثبت و منفی"
            />
            {status !== "ready" && (
              <div className="drive-message" role="status">
                {status === "loading" ? (
                  "در حال ساخت مدل سه‌بعدی…"
                ) : (
                  <>
                    نمایش سه‌بعدی به WebGL 2 نیاز دارد.
                    <button
                      type="button"
                      onClick={() => {
                        setStatus("loading");
                        retry((n) => n + 1);
                      }}
                    >
                      تلاش دوباره
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="drive-play">
            <button
              type="button"
              className="drive-start"
              onClick={() =>
                set((s) => ({
                  ...s,
                  playing: s.locked || !s.playing,
                  locked: false,
                }))
              }
            >
              {state.playing && !state.locked ? (
                <>
                  <Pause size={16} />
                  توقف
                </>
              ) : (
                <>
                  <Play size={16} />
                  حرکت
                </>
              )}
            </button>
            <button
              type="button"
              className="drive-lock"
              aria-pressed={state.locked}
              onClick={() => set((s) => ({ ...s, locked: !s.locked }))}
            >
              <LockKeyhole size={16} />
              برگشت بار
            </button>
            <label>
              فاصلهٔ قطعات
              <input
                dir="ltr"
                type="range"
                min="0"
                max="100"
                value={Math.round(state.spread * 100)}
                onChange={(e) => spread(Number(e.target.value) / 100)}
              />
            </label>
          </div>
          <div
            className="drive-parts"
            dir="ltr"
            role="group"
            aria-label="بررسی جداگانه قطعات"
          >
            {CALLOUTS.map((part, i) => (
              <button
                type="button"
                dir="rtl"
                key={part.key}
                aria-pressed={state.focus === i}
                onClick={() =>
                  set((s) => ({ ...s, focus: s.focus === i ? null : i }))
                }
              >
                <span>0{i + 1}</span>
                {part.label}
              </button>
            ))}
          </div>
          <div className="drive-note" aria-live="polite">
            <div>
              <h3>
                {state.locked
                  ? "برگشت بار مهار شد"
                  : (selected?.label ?? "فری‌ویل در نقش بک‌استاپ")}
              </h3>
              <p>
                {state.locked
                  ? "در این مدل، حلقهٔ بیرونی ثابت است. با شروع برگشت بار، فری‌ویل درگیر می‌شود و شفت خروجی را نگه می‌دارد."
                  : (selected?.note ??
                    "قطعهٔ نارنجی روی خروجی گیربکس است. «برگشت بار» را بزنید تا ببینید چطور از چرخش معکوس درام جلوگیری می‌کند.")}
              </p>
            </div>
            {selected && (
              <button
                type="button"
                onClick={() => set((s) => ({ ...s, focus: null }))}
              >
                <Scan size={18} />
                کل دستگاه
              </button>
            )}
          </div>
        </div>
        <p className="drive-caption">
          مدل آموزشی با نسبت کاهش دور ۴ به ۱. ابعاد و حرکت قطعات شماتیک‌اند.
        </p>
      </div>
    </section>
  );
}
