import { asset } from "@/lib/asset";

/**
 * قطعه‌ها و دستگاه‌های بدون پس‌زمینه.
 *
 * همه از `scripts/build-device.mjs` و `scripts/build-cutouts.mjs` می‌آیند:
 * رندر خام یا عکس استودیویی → حذف پس‌زمینه → برش تا لبه‌ی محتوا → WebP با آلفا.
 * چون پس‌زمینه ندارند، روی هر صحنه‌ای (تیره، شبکه‌ی فنی، گرادیان) می‌نشینند.
 */
export type Cutout = {
  src: string;
  width: number;
  height: number;
  alt: string;
  label: string;
};

/** دستگاه کامل — موتور، کوپلینگ، گیربکس، فری‌ویل، پولی، درام */
export const DEVICE: Cutout = {
  src: asset("/cutouts/device.webp"),
  width: 1038,
  height: 383,
  alt: "ایستگاه درایو نوار نقاله: موتور، کوپلینگ، گیربکس، فری‌ویل روی شفت و پولی",
  label: "دستگاه کامل",
};

/** قطعه‌های تک، برای شناور شدن دور صحنه */
export const PART_CUTOUT: Record<string, Cutout> = {
  roller: {
    src: asset("/cutouts/roller.webp"),
    width: 633,
    height: 692,
    alt: "فری‌ویل رولری کامل با حلقه‌ی بیرونی و راه‌کلید",
    label: "رولری",
  },
  sprag: {
    src: asset("/cutouts/sprag.webp"),
    width: 1038,
    height: 561,
    alt: "قفس المان‌های اسپراگ بین دو حلقه",
    label: "اسپراگ",
  },
  backstop: {
    src: asset("/cutouts/backstop.webp"),
    width: 1026,
    height: 680,
    alt: "بک‌استاپ با اهرم گشتاور روی حلقه‌ی بیرونی",
    label: "بک‌استاپ",
  },
  liftoff: {
    src: asset("/cutouts/liftoff.webp"),
    width: 754,
    height: 676,
    alt: "فری‌ویل با لیفت‌آف هیدرودینامیک",
    label: "لیفت‌آف",
  },
};

export const CALLOUTS = [
  {
    key: "motor",
    label: "الکتروموتور",
    note: "الکتروموتور انرژی الکتریکی را به چرخش شفت ورودی تبدیل می‌کند.",
  },
  {
    key: "coupling",
    label: "کوپلینگ",
    note: "کوپلینگ شفت موتور را به ورودی گیربکس متصل می‌کند و گشتاور را انتقال می‌دهد.",
  },
  {
    key: "gearbox",
    label: "گیربکس",
    note: "گیربکس دور موتور را کاهش می‌دهد و گشتاور بیشتری به شفت خروجی می‌رساند.",
  },
  {
    key: "freewheel",
    label: "فری‌ویل",
    note: "در این چیدمان، فری‌ویل روی شفت خروجی گیربکس قرار دارد و هنگام برگشت بار، جلوی چرخش معکوس را می‌گیرد.",
  },
  {
    key: "pulley",
    label: "درام",
    note: "درام با شفت خروجی می‌چرخد و تسمه را به حرکت درمی‌آورد. شیارهای لوزی روی روکش لاستیکی به خروج آب از سطح تماس کمک می‌کنند.",
  },
];
