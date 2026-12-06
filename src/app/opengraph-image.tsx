import { getHomepage } from "@/lib/data/catalog";
import { storageImage } from "@/lib/media";
import { HOME_OG_CONTENT_TYPE, HOME_PHOTO_WIDTH, OG_SIZE, ogPhoto, renderHomeOg } from "@/lib/og/render";
import { HOME_TITLE } from "@/lib/seo";

export const alt = HOME_TITLE;
export const size = OG_SIZE;
export const contentType = HOME_OG_CONTENT_TYPE;
/** The photo comes from the home carousel in Supabase; pick up a new one within the hour. */
export const revalidate = 3600;

/** The first photo banner of the home carousel (the team in front of the store). */
async function heroPhoto() {
  try {
    const { banners } = await getHomepage();
    const photo = banners.find((b) => b.placement === "hero" && b.image_url && /\.jpe?g(\?|$)/i.test(b.image_url));
    return photo?.image_url ?? storageImage("/hero/ashour-team.jpg");
  } catch {
    return storageImage("/hero/ashour-team.jpg");
  }
}

export default async function Image() {
  return renderHomeOg({
    photo: await ogPhoto(await heroPhoto(), HOME_PHOTO_WIDTH, OG_SIZE.height),
    eyebrow: "أكتر من 50 سنة",
    title: "بنجهّز بيوت مصر",
    lines: ["أجهزة كهربائية وأدوات منزلية", "من أكبر الماركات في مكان واحد"],
    chips: ["جهاز العروسة", "الدفع عند الاستلام"],
  });
}
