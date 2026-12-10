"use client";

import type { CSSProperties } from "react";
import { CardDeal, type DealCard } from "@/components/ui/card-deal";
import BkeProfileSection from "./bke-profile-section";

const LEAD_IN = 0.5;
const HEADING = ["Huy đem năng lực + chân thành", "tới phục vụ quý Anh/Chị"];

const ITEMS = [
  { title: "Nền tảng",     lines: ["Kỹ sư xuất sắc Bách khoa Hà Nội", "6 học bổng & công bố khoa học"] },
  { title: "Kinh nghiệm", lines: ["3+ năm kinh nghiệm", "Điện gió, điện mặt trời, pin lưu trữ", "Tư vấn thiết kế, quản lý dự án"] },
  { title: "Tư duy", lines: ["Đảm bảo kinh tế - kỹ thuật", "Trải nghiệm khách hàng liền mạch"] },
  { title: "Đồng hành", lines: ["BKE Solar là đơn vị phân phối và bảo hành chính hãng Sungrow & Hoymiles"] },
];

const CARDS: DealCard[] = ITEMS.map((c) => ({
  label: `${c.title}: ${c.lines.join(", ")}`,
  content: (
    // The card is the container and the padding sits inside, so cqw measures the whole card.
    // Coloured through the --deal-* variables, so the copy filled with the light gets white type on blue.
    <div className="h-full w-full bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#0a0a0b)] [container-type:size]">
      <div className="flex h-full flex-col justify-between p-[6cqw]">
        <span className="text-[7.5cqw] leading-[1.08] font-bold tracking-[-0.03em]">
          {c.title}
        </span>
        <ul className="list-disc space-y-[0.25em] pl-[1em] text-[4.8cqw] leading-[1.25] font-semibold">
          {c.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  ),
}));

export default function CapabilitiesSection({ mobile = false }: { mobile?: boolean }) {
  if (mobile) {
    return (
      <section id="capabilities-title" tabIndex={-1} aria-labelledby="capabilities-heading" className="bg-slate-50 px-5 py-10 text-slate-950">
        <div className="mx-auto max-w-xl">
          <h2 id="capabilities-heading" className="mb-5 text-center text-xl leading-tight font-bold text-balance">
            <span className="block">{HEADING[0]}</span>{" "}
            <span className="block">{HEADING[1]}</span>
          </h2>
          <div className="grid gap-2.5">
            {ITEMS.map(({ title, lines }) => (
              <div key={title} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                <h3 className="text-base leading-tight font-bold">{title}</h3>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-sm leading-snug font-semibold text-slate-700">
                  {lines.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-label={HEADING.join(" ")}
      className="gf-capabilities"
      style={{ "--capabilities-lead": `${LEAD_IN * 100}svh` } as CSSProperties}
    >
      <div className="relative">
        <span id="capabilities-title" className="gf-capabilities-anchor" aria-hidden="true" />
        <CardDeal
          cards={CARDS}
          length={1.85}
          leadIn={LEAD_IN}
          headroom={0.32}
          footroom={0.08}
          className="gf-capabilities-deal text-white"
        >
          {/* A night band: a blue bloom rises from below as the cards land, and the foot fades to the white page. */}
          <div className="capabilities-blue absolute inset-0" />
          <div
            className="absolute inset-x-[-20%] bottom-0 h-[110svh]"
            style={{
              opacity: "var(--form)",
              translate: "0 calc((1 - var(--form)) * 18svh)",
            }}
          >
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgba(25,62,174,0.08)_30%,rgba(47,99,255,0.2)_55%,rgba(10,69,255,0.32)_75%,rgba(8,25,71,0.2)_100%)]" />
          </div>
          <div
            className="absolute inset-x-0 bottom-0 h-[24svh] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.1)_25%,rgba(255,255,255,0.4)_55%,rgba(255,255,255,0.85)_82%,#fff_100%)]"
            style={{ opacity: "clamp(0, (var(--form) - 0.6) * 2.5, 1)" }}
          />
          <h2 id="capabilities-heading" className="capabilities-title">
            <span className="block">{HEADING[0]}</span>{" "}
            <span className="block text-white/75">{HEADING[1]}</span>
          </h2>
        </CardDeal>
      </div>
      <BkeProfileSection />
    </section>
  );
}
