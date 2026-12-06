import { Logo } from "@/components/brand/logo";
import type { CategoryNode } from "@/lib/types";
import { DesktopNav, HeaderActions, MobileNav, SearchBox } from "./header-client";

export function SiteHeader({ tree, announcement }: { tree: CategoryNode[]; announcement: string | null }) {
  return (
    <>
      <header className="relative z-40 md:sticky md:top-0">
        {announcement && (
          <div className="bg-ink-950 text-center text-[12px] font-medium text-gold-300 sm:text-[13px]">
            <p className="container-page truncate py-2">{announcement}</p>
          </div>
        )}
        <div className="bg-ink-900">
          <div className="container-page flex h-16 items-center gap-2 sm:gap-4 lg:h-[72px]">
            <MobileNav tree={tree} />
            <Logo className="shrink-0" />
            <SearchBox className="mx-auto hidden max-w-2xl flex-1 md:block" />
            <div className="ms-auto md:ms-0">
              <HeaderActions />
            </div>
          </div>
        </div>
        <DesktopNav tree={tree} />
      </header>
      {/* Phones only: the search bar sits under the header and stays pinned to the top while scrolling. */}
      <div className="sticky top-0 z-30 bg-ink-900 shadow-[0_6px_16px_-8px_rgb(0_0_0/0.45)] md:hidden">
        <div className="container-page pb-3 pt-0.5">
          <SearchBox />
        </div>
      </div>
    </>
  );
}
