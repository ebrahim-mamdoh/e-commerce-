import type { Metadata } from "next";
import { itemListLd, ldJson, pageMeta } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingView } from "@/components/listing/listing-view";
import { Breadcrumbs } from "@/components/ui/section";
import { CategoryIcon } from "@/components/ui/icons";
import { getCategories, getProductPool } from "@/lib/data/catalog";

async function resolve(slug: string) {
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  const parent = category.parent_id ? categories.find((c) => c.id === category.parent_id) ?? null : null;
  const children = categories.filter((c) => c.parent_id === category.id);
  const siblings = parent ? categories.filter((c) => c.parent_id === parent.id) : children;
  return { category, parent, children, siblings };
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolve(slug);
  if (!r) return { title: "القسم غير موجود" };
  const title = r.parent ? `${r.category.name_ar} — ${r.parent.name_ar}` : r.category.name_ar;
  return pageMeta({ ownImage: true,
    title,
    description: r.category.description ?? `تسوق ${r.category.name_ar} من عاشور — أسعار واضحة، ماركات متعددة، والدفع عند الاستلام. خدمة تعرفها من زمان.`,
    path: `/category/${slug}`,
  });
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const r = await resolve(slug);
  if (!r) notFound();
  const { category, parent, children, siblings } = r;

  const pool = await getProductPool();
  const ids = new Set([category.id, ...children.map((c) => c.id)]);
  const products = pool.filter((p) => ids.has(p.category_id));
  const countBy = (id: string) => pool.filter((p) => p.category_id === id).length;

  const subcategories = siblings.map((s) => ({ slug: s.slug, name: s.name_ar, count: countBy(s.id), active: s.id === category.id }));

  return (
    <div className="container-page pb-6">
      <Breadcrumbs
        items={[...(parent ? [{ label: parent.name_ar, href: `/category/${parent.slug}` }] : []), { label: category.name_ar }]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(itemListLd(category.name_ar, `/category/${category.slug}`, products)) }} />
      <header className="mb-5 flex items-center gap-4 rounded-card bg-ink-900 p-5 text-white sm:p-7">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10 text-gold-400 sm:size-16">
          <CategoryIcon name={category.icon} className="size-7 sm:size-8" />
        </span>
        <div>
          <h1 className="text-2xl font-bold sm:text-[32px]">{category.name_ar}</h1>
          {category.description && <p className="mt-1 max-w-2xl text-sm text-white/70 sm:text-[15px]">{category.description}</p>}
        </div>
      </header>

      {!parent && children.length > 0 && (
        <ul className="scrollbar-none -mx-4 mb-6 flex gap-2.5 overflow-x-auto px-4 md:-mx-6 md:px-6">
          {children.map((c) => (
            <li key={c.id} className="shrink-0">
              <Link href={`/category/${c.slug}`} className="flex w-28 flex-col items-center gap-2 rounded-card bg-surface p-2.5 text-center ring-1 ring-ink-200/60 hover:shadow-lift sm:w-32">
                <span className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#f3f1ec]">
                  {c.image_url && <Image src={c.image_url} alt="" fill sizes="128px" className="object-contain p-1.5" />}
                </span>
                <span className="text-[13px] font-semibold leading-tight text-ink-800">{c.name_ar}</span>
                <span className="num text-[11px] text-ink-400">{countBy(c.id)} منتج</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ListingView pool={products} searchParams={sp} basePath={`/category/${slug}`} subcategories={subcategories} />
    </div>
  );
}
