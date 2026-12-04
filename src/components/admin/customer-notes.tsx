"use client";
import { useState } from "react";
import { saveCustomerNotes } from "@/app/admin/(panel)/customers/actions";
import { buttonClass } from "@/components/ui/button";
import { useAction } from "./client-ui";
import { inputCls } from "./ui";

export function CustomerNotes({ id, initial }: { id: string; initial: string }) {
  const [notes, setNotes] = useState(initial);
  const { run, pending } = useAction();
  return (
    <div className="space-y-2">
      <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} placeholder="ملاحظات داخلية عن العميل" aria-label="ملاحظات العميل" className={`${inputCls} h-auto py-2`} />
      <button type="button" disabled={pending || notes === initial} onClick={() => run(() => saveCustomerNotes(id, notes))} className={buttonClass({ variant: "outline", size: "sm" })}>
        حفظ
      </button>
    </div>
  );
}
