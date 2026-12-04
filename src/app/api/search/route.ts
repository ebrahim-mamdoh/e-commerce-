import { NextResponse, type NextRequest } from "next/server";
import { getCategories, getProductsByIds, searchProductIds } from "@/lib/data/catalog";
import { brandLabel, primaryImage } from "@/lib/product";

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ products: [], categories: [] });

  const [ids, categories] = await Promise.all([searchProductIds(q, 8), getCategories()]);
  const products = await getProductsByIds(ids);
  const nq = normalize(q);

  return NextResponse.json(
    {
      products: products.map((p) => ({
        slug: p.slug,
        name: p.name_ar,
        brand: brandLabel(p),
        image: primaryImage(p),
        price: p.price,
        compareAt: p.compare_at_price,
      })),
      categories: categories
        .filter((c) => normalize(c.name_ar).includes(nq) || (c.name_en ?? "").toLowerCase().includes(nq))
        .slice(0, 4)
        .map((c) => ({ slug: c.slug, name: c.name_ar })),
    },
    { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } },
  );
}
