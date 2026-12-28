import {
  Abril_Fatface,
  Archivo_Black,
  Bebas_Neue,
  Caveat,
  DM_Serif_Display,
  Homemade_Apple,
  Inter,
  Permanent_Marker,
  Playfair_Display,
  Space_Mono,
  Special_Elite,
} from "next/font/google";

export const inter = Inter({ subsets: ["latin"], display: "swap" });
const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});
const caveat = Caveat({ subsets: ["latin"], display: "swap" });
const homemade = Homemade_Apple({ weight: "400", subsets: ["latin"], display: "swap" });
const archivo = Archivo_Black({ weight: "400", subsets: ["latin"], display: "swap" });
const dmSerif = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});
const spaceMono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], display: "swap" });
const abril = Abril_Fatface({ weight: "400", subsets: ["latin"], display: "swap" });
const specialElite = Special_Elite({ weight: "400", subsets: ["latin"], display: "swap" });
const marker = Permanent_Marker({ weight: "400", subsets: ["latin"], display: "swap" });

export const FONTS = {
  inter: { label: "Inter", family: inter.style.fontFamily },
  bebas: { label: "Bebas Neue", family: bebas.style.fontFamily },
  playfair: { label: "Playfair Display", family: playfair.style.fontFamily },
  dmSerif: { label: "DM Serif Display", family: dmSerif.style.fontFamily },
  abril: { label: "Abril Fatface", family: abril.style.fontFamily },
  archivo: { label: "Archivo Black", family: archivo.style.fontFamily },
  caveat: { label: "Caveat", family: caveat.style.fontFamily },
  homemade: { label: "Homemade Apple", family: homemade.style.fontFamily },
  marker: { label: "Permanent Marker", family: marker.style.fontFamily },
  spaceMono: { label: "Space Mono", family: spaceMono.style.fontFamily },
  specialElite: { label: "Special Elite", family: specialElite.style.fontFamily },
} as const;

export type FontKey = keyof typeof FONTS;
export const FONT_KEYS = Object.keys(FONTS) as FontKey[];

export function fontFamily(key: FontKey): string {
  return (FONTS[key] ?? FONTS.inter).family;
}

/** Force the browser to download every font so canvas text renders correctly. */
export async function loadAllFonts(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  const loads: Promise<unknown>[] = [];
  for (const key of FONT_KEYS) {
    const fam = FONTS[key].family;
    for (const variant of ["400", "700", "italic 400", "italic 700"]) {
      loads.push(document.fonts.load(`${variant} 40px ${fam}`).catch(() => null));
    }
  }
  await Promise.all(loads);
  await document.fonts.ready;
}
