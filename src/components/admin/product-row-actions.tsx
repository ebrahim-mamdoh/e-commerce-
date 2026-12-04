"use client";
import Link from "next/link";
import { Archive, ExternalLink, Eye, EyeOff, Pencil } from "lucide-react";
import { deleteProduct, setProductStatus } from "@/app/admin/(panel)/products/actions";
import { ConfirmButton, useAction } from "./client-ui";

export function ProductRowActions({ id, slug, status }: { id: string; slug: string; status: "draft" | "published" | "archived" }) {
  const { run, pending } = useAction();
  const btn = "grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-900 disabled:opacity-40";
  return (
    <div className="flex items-center justify-end gap-0.5">
      <Link href={`/admin/products/${id}`} className={btn} aria-label="تعديل" title="تعديل">
        <Pencil className="size-4" />
      </Link>
      {status === "published" && (
        <Link href={`/product/${slug}`} target="_blank" className={btn} aria-label="عرض في المتجر" title="عرض في المتجر">
          <ExternalLink className="size-4" />
        </Link>
      )}
      <button
        type="button"
        disabled={pending}
        className={btn}
        aria-label={status === "published" ? "إخفاء (مسودة)" : "نشر"}
        title={status === "published" ? "إخفاء (مسودة)" : "نشر"}
        onClick={() => run(() => setProductStatus(id, status === "published" ? "draft" : "published"))}
      >
        {status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
      {status !== "archived" && (
        <button type="button" disabled={pending} className={btn} aria-label="أرشفة" title="أرشفة" onClick={() => run(() => setProductStatus(id, "archived"))}>
          <Archive className="size-4" />
        </button>
      )}
      <ConfirmButton onConfirm={() => deleteProduct(id)} label="" confirmText="حذف المنتج نهائيًا؟ الطلبات القديمة هتحتفظ باسم المنتج. الأفضل الأرشفة لو مش متأكد." className="px-2" />
    </div>
  );
}
