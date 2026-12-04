"use client";
import { useActionState } from "react";
import { Mail } from "lucide-react";
import { subscribeNewsletter, type NewsletterState } from "@/app/(store)/actions";

export function Newsletter() {
  const [state, action, pending] = useActionState<NewsletterState, FormData>(subscribeNewsletter, { status: "idle" });
  return (
    <section className="container-page" aria-labelledby="newsletter-title">
      <div className="grid items-center gap-6 rounded-[22px] bg-ink-900 p-6 sm:p-10 md:grid-cols-2">
        <div>
          <h2 id="newsletter-title" className="text-2xl font-bold text-white sm:text-3xl">
            خليك أول من يعرف بالعروض
          </h2>
          <p className="mt-2 text-white/70">اشترك واعرف مواعيد مهرجان عاشور السنوي والعروض الجديدة أول بأول. مش هنبعتلك رسائل مزعجة.</p>
        </div>
        <form action={action} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">
            البريد الإلكتروني
          </label>
          <div className="relative flex-1">
            <Mail className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-400" aria-hidden />
            <input
              id="newsletter-email"
              name="email"
              type="email"
              required
              dir="ltr"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-12 w-full rounded-xl bg-white ps-11 pe-4 text-start text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-gold-500"
            />
          </div>
          <button type="submit" disabled={pending} className="h-12 rounded-xl bg-gold-500 px-6 font-bold text-ink-950 hover:bg-gold-400 disabled:opacity-60">
            {pending ? "جارٍ الاشتراك..." : "اشترك"}
          </button>
          <p role="status" className="basis-full text-sm sm:hidden">
            {state.message && <span className={state.status === "error" ? "text-festival-100" : "text-gold-300"}>{state.message}</span>}
          </p>
        </form>
        {state.message && (
          <p role="status" className={`hidden text-sm sm:col-span-2 sm:block ${state.status === "error" ? "text-festival-100" : "text-gold-300"}`}>
            {state.message}
          </p>
        )}
      </div>
    </section>
  );
}
