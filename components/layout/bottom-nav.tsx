"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useRef } from "react";
import { Icon, type SymbolName as IconName } from "@/components/forest/icon";
import { isCloudConfigured } from "@/lib/cloud/config";
import { isFirebaseSelected } from "@/lib/firebase/config";

const navItems: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/dashboard", label: "ホーム", icon: "home" },
  { href: "/workouts", label: "筋トレ", icon: "lift" },
  { href: "/meals", label: "食事", icon: "meal" },
  { href: "/progress", label: "進捗", icon: "chart" },
  { href: "/settings", label: "設定", icon: "gear" },
];

export function BottomNav({ onOpenTab }: { onOpenTab: (href: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname().replace(/\/$/, "");
  return (
    <>
      {" "}
      <nav
        aria-label="メインナビゲーション"
        className="mobile-nav fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-white pb-[env(safe-area-inset-bottom)] lg:sticky lg:inset-auto lg:top-8 lg:z-auto lg:mt-11 lg:self-start lg:border-r lg:bg-transparent lg:py-2 lg:pr-4"
      >
        <div className="mx-auto flex h-[var(--mobile-nav-height)] max-w-xl items-stretch gap-1 px-2 py-1.5 lg:h-auto lg:flex-col lg:gap-1 lg:p-0">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href === "/dashboard" && pathname === "/weekly-review") ||
              (item.href === "/progress" && ["/weight", "/photos"].includes(pathname));
            return (
              <Fragment key={item.href}>
                {item.href === "/meals" && (
                  <button
                    className="quick-add"
                    aria-label="クイック追加"
                    aria-haspopup="dialog"
                    onClick={() => dialog.current?.showModal()}
                  >
                    <span>
                      <Icon name="plus" size={27} />
                    </span>
                  </button>
                )}
                <Link
                  href={item.href}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={item.href === "/settings" ? "app-nav-item desktop-settings" : "app-nav-item"}
                  onNavigate={(event) => {
                    if (pathname === item.href) {
                      event.preventDefault();
                      const { pathname: currentPath, search, hash } = window.location;
                      if (search || hash) window.history.replaceState(null, "", currentPath);
                    }
                    onOpenTab(item.href);
                  }}
                >
                  <span className="app-nav-icon">
                    <Icon name={item.icon} size={23} />
                  </span>
                  {item.label}
                </Link>
              </Fragment>
            );
          })}
        </div>

        <p className="mt-4 hidden border-t border-[var(--line)] px-2 pb-1 pt-4 text-[13px] leading-6 text-[var(--muted)] lg:block">
          <Icon name="lock" size={14} />
          {isFirebaseSelected
            ? "記録はクラウドに、身体写真は端末に保存。"
            : isCloudConfigured
              ? "記録はアカウントに保存。"
              : "記録はこのブラウザに保存。"}
        </p>
      </nav>{" "}
      <dialog ref={dialog} aria-label="クイック追加" className="forest-sheet">
        <div className="flex justify-between items-center">
          <strong>記録する</strong>
          <button onClick={() => dialog.current?.close()}>閉じる</button>
        </div>
        {[
          ["/weight/", "体重"],
          ["/meals/?add=1", "食事"],
          ["/workouts/?start=1", "筋トレ"],
          ["/workouts/#daily-burn-title", "消費カロリー"],
          ["/photos/", "身体写真"],
        ].map(([href, label]) => (
          <Link
            className="quick-link"
            key={href}
            href={href}
            onClick={(event) => {
              dialog.current?.close();
              const destination = href.split(/[?#]/)[0].replace(/\/$/, "");
              if (destination !== pathname) return;
              const target = document.getElementById(
                {
                  食事: "meal-composer-heading",
                  筋トレ: "workout-selected-date",
                  体重: "weight-date",
                  消費カロリー: "daily-burn-title",
                }[label] ?? "",
              );
              if (target) {
                event.preventDefault();
                if (target instanceof HTMLDetailsElement) target.open = true;
                target.scrollIntoView({ block: "start" });
              }
            }}
            onNavigate={() => onOpenTab(href.split(/[?#]/)[0].replace(/\/$/, ""))}
          >
            {label}
            <Icon name="right" size={17} />
          </Link>
        ))}
      </dialog>
    </>
  );
}
