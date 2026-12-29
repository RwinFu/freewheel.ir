import { pageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Download, MoveUpLeft } from "lucide-react";

import {
  CategoryChips,
  CategoryFilterProvider,
  CategoryItem,
  CategoryTag,
} from "@/components/category-filter";
import { Reveal } from "@/components/motion";
import { PageTransition, SharedElement } from "@/components/page-transition";
import { PartSearch } from "@/components/part-search";
import { BuyNote, Callout, DatasheetLink, Panel, SectionHeading, SpecTable } from "@/components/ui";
import { SERIES_IMAGE } from "@/content/product-images";
import {
  RINGSPANN_DATASHEETS,
  RINGSPANN_OTHER_SERIES,
  RINGSPANN_SERIES,
} from "@/content/ringspann";
import { SHOPS } from "@/content/site";
import {
  SERIES_CATEGORIES,
  categoryById,
  seriesCategory,
  withCounts,
} from "@/content/taxonomy";
import { num } from "@/lib/utils";

const SERIES_CATEGORIES_COUNTED = withCounts(
  SERIES_CATEGORIES,
  RINGSPANN_SERIES.map((series) => series.slug),
  seriesCategory,
);

export const metadata: Metadata = pageMetadata({
  title: "فری‌ویل RINGSPANN — سری FGR … R و سایر سری‌ها",
  description:
    "معرفی سری‌های فری‌ویل RINGSPANN: FGR … R تا ۶۸٬۰۰۰ نیوتن‌متر، سری‌های FZ، BM … R، FB، FRHN، FRHD، FKh، FXM، FXN و SF با مشخصات کاتالوگی و لینک دانلود دیتاشیت رسمی هر سری.",
  path: "/ringspann",
});

export default function RingspannPage() {
  return (
    <PageTransition>
      <section className="relative border-b border-line">
        <div className="blueprint absolute inset-x-0 top-0 h-64 opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-[1240px] px-6 py-16">
          <nav className="mb-6 flex items-center gap-2 text-[12px] text-fg-dim">
            <Link href="/" className="hover:text-accent">
              خانه
            </Link>
            <span className="text-line-2">/</span>
            <span className="text-fg-muted">RINGSPANN</span>
          </nav>

          <Reveal>
            <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-fg-dim">
              <span className="border border-accent/50 px-2 py-[3px] text-accent">سازنده‌ی اصلی</span>
              <span className="border border-line-2 px-2 py-[3px]">RINGSPANN GmbH — Bad Homburg, Germany</span>
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-6 max-w-3xl text-[34px] leading-tight text-fg sm:text-[42px]">
              فری‌ویل RINGSPANN: سری‌ها، محدوده‌ها و جدول مشخصات
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-2xl text-[15.5px] leading-8 text-fg-muted">
              برنامه‌ی RINGSPANN از فری‌ویل داخلی کوچک تا بک‌استاپ ۳۲۰ میلی‌متری را پوشش می‌دهد.
              این‌جا سری‌هایی را آورده‌ایم که در بازار ایران قابل تأمین‌اند و برایشان استعلام
              می‌گیریم. اعداد همه از کاتالوگ سازنده نقل شده است.
            </p>
          </Reveal>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="w-full max-w-xl flex-1">
              <PartSearch className="relative w-full" />
            </div>
            <a
              href={SHOPS.bearing.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-accent/30 bg-ocean px-5 py-3 text-[13px] font-semibold text-white shadow-lg shadow-ocean/10 transition-colors hover:bg-ocean-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              استعلام قیمت و خرید آنلاین
              <MoveUpLeft className="h-4 w-4 text-accent-soft" aria-hidden="true" />
            </a>
            <a
              href="#datasheets"
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-line-2 bg-panel px-5 py-3 text-[13px] text-fg-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              دانلود دیتاشیت‌ها
            </a>
          </div>

          <Reveal delay={0.15}>
            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-line pt-8 sm:grid-cols-4">
              <div>
                <dt className="text-[11.5px] text-fg-dim">سری فعال در این صفحه</dt>
                <dd className="tnum mt-1 text-[24px] font-semibold">{RINGSPANN_SERIES.length}</dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-fg-dim">بیشترین گشتاور (FXM)</dt>
                <dd className="tnum mt-1 text-[24px] font-semibold" dir="ltr">
                  {num(1230000)}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-fg-dim">بیشترین قطر سوراخ (FRHD)</dt>
                <dd className="tnum mt-1 text-[24px] font-semibold" dir="ltr">
                  533 mm
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-fg-dim">سایز سری FGR … R</dt>
                <dd className="tnum mt-1 text-[24px] font-semibold" dir="ltr">
                  12 → 150
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 py-16">
        <SectionHeading
          kicker="مقایسه‌ی سری‌ها"
          title="کدام سری برای کار شما؟"
          desc="سه ستون مهم: نوع المان، حداکثر گشتاور و حداکثر قطر شفت. اگر بین دو سری مردد هستید، نوع نصب و دور آزاد را تعیین‌کننده کنید."
        />

        <Reveal className="mt-8">
          <SpecTable
            columns={[
              "سری",
              "خانواده",
              "المان",
              "حداکثر گشتاور (N·m)",
              "حداکثر قطر شفت (mm)",
              "تعداد سایز ثبت‌شده",
            ]}
            rows={RINGSPANN_SERIES.map((series) => [
              series.designation,
              series.family,
              series.element === "roller" ? "رولری" : "اسپراگ",
              num(series.maxTorqueNm),
              series.maxBoreMm,
              series.sizes.length > 0 ? series.sizes.length : "—",
            ])}
            caption="مقادیر از کاتالوگ RINGSPANN؛ برای ابعاد هر سایز به صفحه‌ی همان سری بروید."
          />
        </Reveal>

        <CategoryFilterProvider>
          <div className="mt-8">
            <CategoryChips
              categories={SERIES_CATEGORIES_COUNTED}
              label="فیلتر سری‌ها بر اساس شکل تأمین"
            />
          </div>
          <div className="mt-6 flex flex-col gap-4 border border-accent/25 bg-ocean px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <p className="text-[16px] font-bold">مدل را پیدا کردید؟ خرید را از این‌جا ادامه دهید.</p>
              <p className="mt-1.5 text-[12.5px] leading-6 text-white/70">
                برای استعلام قیمت و خرید فری‌ویل، به فروشگاه آنلاین
                <span dir="ltr" className="mx-1.5 inline-block font-semibold text-accent-soft">
                  bearingonline.ir
                </span>
                بروید.
              </p>
            </div>
            <a
              href={SHOPS.bearing.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 bg-accent px-5 py-3 text-[13px] font-bold text-white transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              استعلام قیمت و خرید
              <MoveUpLeft className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <div data-filter-grid className="mt-7 grid gap-5 lg:grid-cols-3">
            {RINGSPANN_SERIES.map((series) => {
              const category = categoryById(SERIES_CATEGORIES, seriesCategory(series.slug));
              const product = SERIES_IMAGE[series.slug];
              return (
                <CategoryItem key={series.slug} category={seriesCategory(series.slug)}>
                  <article className="group/card flex h-full flex-col overflow-hidden border border-line bg-panel transition-all duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_18px_50px_rgba(28,21,16,0.12)]">
                    <Link
                      href={`/ringspann/${series.slug}`}
                      transitionTypes={["nav-forward"]}
                      className="group/item flex flex-1 flex-col"
                    >
                      {product ? (
                        <SharedElement name={`series-image-${series.slug}`}>
                          <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-ocean">
                            <Image
                              src={product.src}
                              alt={product.alt}
                              fill
                              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                              className="object-cover opacity-90 transition-all duration-700 group-hover/item:scale-[1.06] group-hover/item:opacity-100"
                            />
                            <span
                              className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#2A1E18]/85 to-transparent"
                              aria-hidden="true"
                            />
                            {category ? (
                              <CategoryTag category={category} className="absolute right-3 top-3" />
                            ) : null}
                          </div>
                        </SharedElement>
                      ) : null}
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <span dir="ltr" className="text-[18px] font-semibold text-fg">
                            {series.designation}
                          </span>
                          <p className="mt-2 text-[12.5px] text-fg-dim">{series.family}</p>
                          <p className="mt-3 text-[13.5px] leading-7 text-fg-muted">
                            {series.tagline}
                          </p>
                          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line/70 pt-4">
                            <div>
                              <dt className="text-[10.5px] text-fg-dim">حداکثر گشتاور</dt>
                              <dd className="tnum mt-1 text-[12px] font-semibold text-fg" dir="ltr">
                                {num(series.maxTorqueNm)} N·m
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[10.5px] text-fg-dim">حداکثر قطر شفت</dt>
                              <dd className="tnum mt-1 text-[12px] font-semibold text-fg" dir="ltr">
                                {series.maxBoreMm} mm
                              </dd>
                            </div>
                          </dl>
                        </div>
                        <span className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-[12.5px] text-fg-dim transition-colors group-hover/item:text-accent">
                          مشخصات و جدول ابعاد
                          <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                    <a
                      href={SHOPS.bearing.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`استعلام قیمت ${series.designation} در bearingonline.ir`}
                      className="mx-4 mb-4 mt-1 flex min-h-14 items-center justify-between gap-3 bg-ocean px-4 py-3 text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <span>
                        <span className="block text-[12.5px] font-bold">استعلام قیمت و خرید</span>
                        <span dir="ltr" className="mt-1 block text-[10.5px] text-accent-soft">
                          bearingonline.ir
                        </span>
                      </span>
                      <ArrowUpLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                    {series.datasheet ? (
                      <div className="px-4 pb-4">
                        <DatasheetLink
                          href={series.datasheet.href}
                          label={series.datasheet.label}
                          className="w-full justify-center"
                        />
                      </div>
                    ) : null}
                  </article>
                </CategoryItem>
              );
            })}
          </div>
        </CategoryFilterProvider>
      </section>

      <section id="datasheets" className="scroll-mt-24 border-b border-line">
        <div className="mx-auto max-w-[1240px] px-6 py-16">
          <SectionHeading
            kicker="دانلود دیتاشیت‌ها"
            title="دیتاشیت رسمی RINGSPANN برای دانلود"
            desc="فایل PDF دیتاشیت سازنده برای سری‌هایی که داریم؛ ابعاد، گشتاورهای مجاز در سرعت‌های مختلف و نکات مونتاژ داخل همین فایل‌هاست. مبنای سایزبندی نهایی را دیتاشیت بگیرید، نه جدول خلاصه‌ی این سایت."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RINGSPANN_DATASHEETS.map((sheet, index) => (
              <Reveal key={sheet.href} delay={index * 0.03}>
                <Panel className="flex h-full flex-col p-5">
                  <div dir="ltr" className="text-start text-[15px] font-semibold text-fg">
                    {sheet.designation}
                  </div>
                  <div className="mt-2 text-[13px] text-fg-muted">{sheet.title}</div>
                  <p className="mt-2 flex-1 text-[12.5px] leading-6 text-fg-dim">{sheet.note}</p>
                  <DatasheetLink href={sheet.href} label={sheet.label} className="mt-4 w-full justify-center" />
                </Panel>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-panel/40">
        <div className="mx-auto grid max-w-[1240px] gap-6 px-6 py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <Panel className="h-full p-7">
              <h2 className="text-[22px] text-fg">درباره‌ی کد «R» که در بازار می‌شنوید</h2>
              <div className="mt-4 space-y-4 text-[14.5px] leading-8 text-fg-muted">
                <p>
                  خیلی‌ها این قطعه را با کد کوتاه می‌خوانند؛ مثلاً می‌گویند «فری‌ویل R35». کد کامل
                  کاتالوگی همان <span dir="ltr" className="text-fg">FGR 35 R</span> است و عدد
                  بعد از FGR، قطر سوراخ به میلی‌متر است. سری FGR … R تا سایز ۱۵۰ می‌رود؛ بالاتر
                  از آن چیزی به اسم R160 یا R220 در این سری وجود ندارد.
                </p>
                <p>
                  اگر قطر شفت شما بالای ۱۵۰ میلی‌متر است، مسیر درست این است:{" "}
                  <Link href="/ringspann/fb" className="text-accent hover:underline">
                    سری FB
                  </Link>{" "}
                  تا ۳۰۰ میلی‌متر و ۱۶۰٫۰۰۰ نیوتن‌متر، یا{" "}
                  <Link href="/ringspann/frhn" className="text-accent hover:underline">
                    سری FRHN
                  </Link>{" "}
                  تا ۳۲۰ میلی‌متر و ۵۰۳٫۵۵۰ نیوتن‌متر.
                </p>
                <p>
                  در استعلام، کد کامل و جهت چرخش را بنویسید. این دو مورد رایج‌ترین دلیل برگشت
                  قطعه از پروژه است.
                </p>
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="flex h-full flex-col gap-5">
              <Callout title="اعداد کاتالوگی، نه تخمینی">
                اعدادی که در این سایت آمده از دیتاشیت سازنده نقل شده است. وزن چند سایز را که
                تأیید نکرده‌ایم، خالی گذاشته‌ایم تا عدد نادرست جلوی چشم شما نباشد. قبل از
                سفارش، آخرین نسخه‌ی دیتاشیت را کنترل می‌کنیم.
              </Callout>
              <BuyNote compact />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 py-16">
        <SectionHeading
          kicker="خارج از فهرست بالا"
          title="سری‌های تکمیلی RINGSPANN"
          desc="این‌ها را در صفحه‌ی جداگانه نیاورده‌ایم چون تعداد درخواستشان کم است؛ اما در دسترس‌اند و برای بعضی کاربردها دقیقاً جواب می‌دهند."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RINGSPANN_OTHER_SERIES.map((series, index) => (
            <Reveal key={series.designation} delay={index * 0.03}>
              <Panel className="h-full p-5">
                <div dir="ltr" className="text-[15px] font-semibold text-fg">
                  {series.designation}
                </div>
                <div className="mt-2 text-[13px] text-fg-muted">{series.title}</div>
                <p className="mt-2 text-[12.5px] leading-6 text-fg-dim">{series.note}</p>
                {series.datasheet ? (
                  <DatasheetLink href={series.datasheet.href} label={series.datasheet.label} className="mt-4 w-full justify-center" />
                ) : null}
              </Panel>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-5 border border-line bg-panel p-7">
            <div>
              <h2 className="text-[20px] text-fg">خرید و استعلام قیمت</h2>
              <p className="mt-2 max-w-xl text-[14px] leading-7 text-fg-muted">
                خرید قطعه در فروشگاه آنلاین{" "}
                <span dir="ltr" className="font-semibold text-fg">
                  {SHOPS.bearing.name}
                </span>{" "}
                انجام می‌شود. برای سایزبندی و انتخاب نسخه (استاندارد، X، با اهرم، با فلنج) فرم
                سایت را پر کنید یا تماس بگیرید.
              </p>
            </div>
            <a
              href={SHOPS.bearing.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-accent px-5 py-3 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-soft"
            >
              ورود به فروشگاه
              <MoveUpLeft className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
      </section>
    </PageTransition>
  );
}
