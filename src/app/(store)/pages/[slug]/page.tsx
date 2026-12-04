import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/ui/markdown";
import { Breadcrumbs } from "@/components/ui/section";
import { getContentPage, getContentPages } from "@/lib/data/catalog";
import { cn, formatDate } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/pages/[slug]">): Promise<Metadata> {
  const page = await getContentPage((await params).slug);
  if (!page) return { title: "الصفحة غير موجودة" };
  const description = page.body.replace(/[#*_>`[]()-]/g, " ").replace(/s+/g, " ").trim().slice(0, 158);
  return pageMeta({ ownImage: true, title: page.title, description, path: `/pages/${page.slug}`, type: "article" });
}

export default async function ContentPage({ params }: PageProps<"/pages/[slug]">) {
  const { slug } = await params;
  const [page, pages] = await Promise.all([getContentPage(slug), getContentPages()]);
  if (!page) notFound();

  return (
    <div className="container-page pb-6">
      <Breadcrumbs items={[{ label: page.title }]} />
      <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="صفحات المعلومات" className="rounded-card bg-surface p-2 ring-1 ring-ink-200/60 max-lg:order-2">
          <ul>
            {pages.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/pages/${p.slug}`}
                  aria-current={p.slug === slug ? "page" : undefined}
                  className={cn("block rounded-lg px-3 py-2.5 text-sm", p.slug === slug ? "bg-ink-900 font-semibold text-white" : "text-ink-700 hover:bg-canvas")}
                >
                  {p.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/contact" className="block rounded-lg px-3 py-2.5 text-sm text-ink-700 hover:bg-canvas">
                تواصل معنا
              </Link>
            </li>
          </ul>
        </nav>
        <article className="rounded-card bg-surface p-6 ring-1 ring-ink-200/60 sm:p-10">
          <h1 className="mb-6 text-2xl font-bold text-ink-900 sm:text-[32px]">{page.title}</h1>
          <Markdown source={page.body} />
          <p className="mt-8 text-xs text-ink-400">آخر تحديث: {formatDate(page.updated_at)}</p>
        </article>
      </div>
    </div>
  );
}
