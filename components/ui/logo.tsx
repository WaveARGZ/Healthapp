import { Mark } from "@/components/forest/icon";
import Link from "next/link";

export function Logo({ href = "/bodymake" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 shrink-0 items-center text-[22px] font-bold tracking-[-.045em] text-[var(--ink)]" aria-label="BodyMake ホーム">
      <Mark size={28} />BodyMake
    </Link>
  );
}
