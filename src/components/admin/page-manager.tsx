"use client";
import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { deletePage, savePage, type PageInput } from "@/app/admin/(panel)/pages/actions";
import { buttonClass } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { formatDateTime } from "@/lib/utils";
import { ConfirmButton, Modal, useAction } from "./client-ui";
import { Badge, Field, inputCls } from "./ui";

export type AdminPage = { slug: string; title: string; body: string; is_published: boolean; updated_at: string };

export function PageManager({ pages }: { pages: AdminPage[] }) {
  const [editing, setEditing] = useState<{ slug?: string; values: PageInput } | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={() => setEditing({ values: { slug: "", title: "", body: "", is_published: false } })} className={buttonClass({ size: "sm" })}>
          <Plus className="size-4" /> صفحة جديدة
        </button>
      </div>
      <ul className="divide-y divide-ink-100 overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-ink-200/70">
        {pages.map((p) => (
          <li key={p.slug} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {p.title} <span className="text-xs font-normal text-ink-400" dir="ltr">/pages/{p.slug}</span>
              </p>
              <p className="text-xs text-ink-400">آخر تعديل {formatDateTime(p.updated_at)}</p>
            </div>
            <Badge tone={p.is_published ? "success" : "neutral"}>{p.is_published ? "منشورة" : "مسودة"}</Badge>
            {p.is_published && (
              <Link href={`/pages/${p.slug}`} target="_blank" className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100" aria-label="عرض">
                <ExternalLink className="size-4" />
              </Link>
            )}
            <button type="button" onClick={() => setEditing({ slug: p.slug, values: { slug: p.slug, title: p.title, body: p.body, is_published: p.is_published } })} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100" aria-label={`تعديل ${p.title}`}>
              <Pencil className="size-4" />
            </button>
            <ConfirmButton onConfirm={() => deletePage(p.slug)} label="" className="px-2" confirmText={`حذف صفحة «${p.title}»؟ الروابط ليها في الفوتر هتبطل تشتغل.`} />
          </li>
        ))}
      </ul>
      {editing && <PageDialog key={editing.slug ?? "new"} originalSlug={editing.slug} initial={editing.values} onClose={() => setEditing(null)} />}
    </>
  );
}

function PageDialog({ originalSlug, initial, onClose }: { originalSlug?: string; initial: PageInput; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const [preview, setPreview] = useState(false);
  const { run, pending } = useAction();
  return (
    <Modal open onClose={onClose} title={originalSlug ? "تعديل الصفحة" : "صفحة جديدة"} wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => savePage(v, originalSlug), { onSuccess: onClose });
        }}
      >
        <Field label="العنوان *">
          <input required value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} className={inputCls} />
        </Field>
        <Field label="الرابط (slug) *" hint="مثال: return-policy">
          <input required dir="ltr" value={v.slug} onChange={(e) => setV({ ...v, slug: e.target.value.toLowerCase() })} className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-medium text-ink-800">المحتوى</span>
            <button type="button" onClick={() => setPreview((p) => !p)} className="text-xs font-semibold text-gold-700">{preview ? "تحرير" : "معاينة"}</button>
          </div>
          {preview ? (
            <div className="max-h-[50dvh] overflow-y-auto rounded-lg border border-ink-200 p-4">
              <Markdown source={v.body} />
            </div>
          ) : (
            <textarea rows={14} value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} className={`${inputCls} h-auto py-2 leading-7`} aria-label="المحتوى" />
          )}
          <p className="mt-1 text-xs text-ink-400">تنسيق بسيط: ## عنوان · - نقطة · **عريض** · [نص](رابط). لا تكتب وعود (مدة توصيل أو ضمان) غير مؤكدة.</p>
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={v.is_published} onChange={(e) => setV({ ...v, is_published: e.target.checked })} className="size-4 accent-gold-600" /> منشورة
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonClass({ variant: "ghost", size: "sm" })}>إلغاء</button>
          <button type="submit" disabled={pending} className={buttonClass({ size: "sm" })}>{pending ? "جاري الحفظ..." : "حفظ"}</button>
        </div>
      </form>
    </Modal>
  );
}
