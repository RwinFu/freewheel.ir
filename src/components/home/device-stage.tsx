"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Box, Boxes, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { CALLOUTS, DEVICE, DEVICE_EXPLODED } from "@/content/device-media";

const views = [
  { image: DEVICE_EXPLODED, point: "atExploded", icon: Boxes },
  { image: DEVICE, point: "at", icon: Box },
] as const;

const number = (index: number) => String(index + 1).padStart(2, "0");

export function DeviceStage() {
  const [view, setView] = useState(0);
  const [selected, setSelected] = useState(() => CALLOUTS.findIndex(part => part.hero));
  const { image, point } = views[view];
  const current = CALLOUTS[selected];
  const step = (delta: number) =>
    setSelected(index => (index + delta + CALLOUTS.length) % CALLOUTS.length);

  return (
    <section id="device" className="device-section" aria-labelledby="device-title">
      <div className="device-inner">
        <div className="device-head">
          <div>
            <p className="device-kicker">مسیر انتقال قدرت در نوار نقاله</p>
            <h2 id="device-title">فری‌ویل کجا قرار می‌گیرد؟</h2>
          </div>
          <div className="device-switch" role="group" aria-label="نمای دستگاه">
            {views.map(({ image: item, icon: Icon }, index) => (
              <button type="button" key={item.src} aria-pressed={view === index}
                onClick={() => setView(index)}>
                <Icon size={18} aria-hidden="true" />{item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="device-panel">
          <div className="device-stage">
            <div className="device-art">
              <Image key={image.src} src={image.src} alt={image.alt}
                width={image.width} height={image.height}
                sizes="(min-width: 1280px) 1120px, 94vw" />
              <div className="device-points" role="group" aria-label="انتخاب قطعه از روی تصویر">
                {CALLOUTS.map((part, index) => {
                  const { x, y } = part[point];
                  return (
                    <div className="device-point" key={part.key}
                      style={{ left: (10 + index * 20) + "%" }}
                      data-active={index === selected}>
                      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d={`M50 0 V8 L${50 + x - (10 + index * 20)} ${y - 10} v10`}
                          vectorEffect="non-scaling-stroke" />
                      </svg>
                      <i aria-hidden="true" style={{
                        left: 50 + x - (10 + index * 20) + "%", top: y + "%",
                      }} />
                      <button type="button" onClick={() => setSelected(index)}
                        aria-pressed={index === selected} aria-controls="device-detail"
                        aria-label={number(index) + " " + part.label}>
                        <span dir="ltr">{number(index)}</span>
                        <strong>{part.label}</strong>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="device-detail" id="device-detail">
            <div className="device-controls" dir="ltr">
              <button type="button" aria-label="قطعه قبلی" onClick={() => step(-1)}>
                <ChevronLeft aria-hidden="true" />
              </button>
              <span>{number(selected)} / {number(CALLOUTS.length - 1)}</span>
              <button type="button" aria-label="قطعه بعدی" onClick={() => step(1)}>
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
            <div className="device-info" aria-live="polite" aria-atomic="true">
              <h3>{current.label}</h3>
              <p>{current.note}</p>
            </div>
            <Link href="/applications/conveyor">
              فری‌ویل در نوار نقاله <ArrowUpLeft size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
