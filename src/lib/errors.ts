import type { Pair } from "./cake-data";

const MESSAGES: Record<string, Pair> = {
  empty_idea: ["اكتب وصف أو ضيف صورة الأول.", "Add a description or a photo first."],
  invalid_image: ["الصورة مش مناسبة. استخدم JPG أو PNG أو WebP لحد ٥ ميجا.", "That image can't be used. Use JPG, PNG or WebP up to 5 MB."],
  storage: ["معرفناش نحفظ الصورة. جرّب تاني.", "We couldn't save the image. Please try again."],
  ai_refused: ["خدمة الصور رفضت الطلب ده. جرّب تغيّر الوصف أو الصورة.", "The image service declined this request. Try changing the description or photo."],
  ai_busy: ["خدمة الصور مشغولة دلوقتي. جرّب بعد شوية.", "The image service is busy. Try again in a moment."],
  ai_credits: ["خدمة الصور مش متاحة دلوقتي. ممكن تبعت طلبك من غير صورة.", "The image service is unavailable right now. You can still send your request without an image."],
  ai_failed: ["الصورة ماطلعتش. جرّب تاني.", "The image didn't come through. Please try again."],
  past_date: ["اختار ميعاد استلام من النهارده أو بعده.", "Choose a pickup date from today onwards."],
  not_found: ["مش لاقيين الطلب ده. اتأكد من اللينك.", "We couldn't find that request. Check the link."],
  conflict: ["الطلب اتغيّر. اعمل تحديث وجرّب تاني.", "This request changed. Refresh and try again."],
  not_allowed: ["الخطوة دي مش متاحة في حالة الطلب الحالية.", "That step isn't available for this request right now."],
  invalid: ["راجع البيانات المكتوبة.", "Please check what you entered."],
  unauthorized: ["الحساب ده مالوش صلاحية دخول الإدارة.", "This account can't open the studio."],
  bad_login: ["الإيميل أو الباسورد مش صحيح.", "Incorrect email or password."],
  price_required: ["اكتب السعر قبل ما تبعت عرض السعر.", "Enter a price before sending a quote."],
  deposit_too_high: ["العربون أكبر من السعر.", "The deposit is higher than the price."],
  server: ["حصلت مشكلة. جرّب تاني.", "Something went wrong. Please try again."],
};

export function errorPair(code: string | undefined): Pair {
  return (code && MESSAGES[code]) || MESSAGES["server"] || ["حصلت مشكلة.", "Something went wrong."];
}
