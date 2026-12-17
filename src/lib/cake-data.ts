import cakeRoses from "@/assets/cake-roses.webp.asset.json";
import cakeHeart from "@/assets/cake-heart.webp.asset.json";
import cakeFootball from "@/assets/cake-football.webp.asset.json";
import cakeMermaid from "@/assets/cake-mermaid.webp.asset.json";
import cakeTools from "@/assets/cake-tools.webp.asset.json";
import cakeLily from "@/assets/cake-lily.webp.asset.json";
import sailboatCake from "@/assets/sailboat-cake.webp.asset.json";
import sailboatIdea from "@/assets/sailboat-idea.webp.asset.json";

/** [Arabic, English] */
export type Pair = readonly [string, string];

export const BRAND: Pair = ["بيتا بسكويتة", "Beta Baskweta"];
export const BRAND_TAGLINE: Pair = ["تورت مخصوصة", "Custom cakes"];
export const INSTAGRAM_URL = "https://www.instagram.com/beta_baskweta/";

export const OCCASIONS = {
  birthday: ["عيد ميلاد", "Birthday"],
  engagement: ["خطوبة", "Engagement"],
  wedding: ["فرح", "Wedding"],
  anniversary: ["ذكرى أو حب", "Anniversary"],
  graduation: ["تخرّج", "Graduation"],
  achievement: ["نجاح أو إنجاز", "Achievement"],
  baby: ["سبوع أو مولود", "New baby"],
  religious: ["مناسبة دينية", "Religious occasion"],
  gathering: ["تجمّع عائلي", "Family gathering"],
  other: ["مناسبة تانية", "Other"],
} as const satisfies Record<string, Pair>;
export type OccasionId = keyof typeof OCCASIONS;
export const OCCASION_IDS = Object.keys(OCCASIONS) as OccasionId[];

export const FLAVORS = {
  vanilla: ["فانيليا", "Vanilla sponge"],
  chocolate: ["شوكولاتة", "Chocolate sponge"],
  red_velvet: ["ريد فيلفيت", "Red velvet"],
  caramel: ["كراميل", "Caramel sponge"],
} as const satisfies Record<string, Pair>;
export type FlavorId = keyof typeof FLAVORS;
export const FLAVOR_IDS = Object.keys(FLAVORS) as FlavorId[];

export const GALLERY_CATEGORIES = ["عيد ميلاد", "أطفال", "خطوبة وفرح", "تخرج", "أخرى"] as const;
export const GALLERY_CATEGORY_LABELS: Record<string, Pair> = {
  "عيد ميلاد": ["عيد ميلاد", "Birthday"],
  "أطفال": ["أطفال", "Kids"],
  "خطوبة وفرح": ["خطوبة وفرح", "Engagement & wedding"],
  "تخرج": ["تخرج", "Graduation"],
  "أخرى": ["أخرى", "Other"],
};

export const IDEA_EXAMPLES: { title: Pair; copy: Pair }[] = [
  {
    title: ["تورتة زي الصورة", "A cake like the photo"],
    copy: [
      "عايز تورتة شبه اللي في الصورة، بس ألوانها وردي وأبيض والورد أقل.",
      "A cake like the reference, but pink and white, with fewer flowers.",
    ],
  },
  {
    title: ["مجسم شخص أو شخصية", "A person or character"],
    copy: [
      "عايز مجسم للشخص اللي في الصورة بنفس هدومه وشعره، فوق تورتة بسيطة.",
      "A small handmade figure of the person in the photo, with the same clothes and hair, on a simple cake.",
    ],
  },
  {
    title: ["فكرة من غير صورة", "An idea without a photo"],
    copy: [
      "تورتة شكل ملعب كورة، عليها مجسم كورة صغير واسم صاحب عيد الميلاد.",
      "A football-pitch cake with a little sculpted football and the birthday name.",
    ],
  },
];

export type GalleryPhoto = { id: string; url: string; title: string; category: string };

/** Beta's own cakes, shown before anything is added from the admin gallery. */
export const PORTFOLIO: GalleryPhoto[] = [
  { id: "p-roses", url: cakeRoses.url, title: "", category: "عيد ميلاد" },
  { id: "p-heart", url: cakeHeart.url, title: "", category: "عيد ميلاد" },
  { id: "p-football", url: cakeFootball.url, title: "", category: "أطفال" },
  { id: "p-mermaid", url: cakeMermaid.url, title: "", category: "أطفال" },
  { id: "p-tools", url: cakeTools.url, title: "", category: "عيد ميلاد" },
  { id: "p-lily", url: cakeLily.url, title: "", category: "عيد ميلاد" },
];

export const STUDIO_DEMO = { result: sailboatCake.url, reference: sailboatIdea.url };
