"use client";
import { MailCheck, MailOpen } from "lucide-react";
import { deleteMessage, deleteSubscriber, markMessage } from "@/app/admin/(panel)/messages/actions";
import { ConfirmButton, useAction } from "./client-ui";

export function MessageActions({ id, isRead }: { id: string; isRead: boolean }) {
  const { run, pending } = useAction();
  return (
    <div className="flex items-center gap-1">
      <button type="button" disabled={pending} onClick={() => run(() => markMessage(id, !isRead))} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink-600 hover:bg-ink-100">
        {isRead ? <MailOpen className="size-3.5" /> : <MailCheck className="size-3.5" />}
        {isRead ? "غير مقروءة" : "تمت القراءة"}
      </button>
      <ConfirmButton onConfirm={() => deleteMessage(id)} label="" className="px-2" confirmText="حذف الرسالة؟" />
    </div>
  );
}

export function SubscriberDelete({ id }: { id: string }) {
  return <ConfirmButton onConfirm={() => deleteSubscriber(id)} label="" className="px-2" confirmText="حذف المشترك من القائمة؟" />;
}
