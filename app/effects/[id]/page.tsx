import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Workbench } from "../../palette/Workbench";
import { METAS, metaById } from "../../palette/metas";

type Params = { id: string };

export function generateStaticParams(): Params[] {
  return METAS.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const meta = metaById(id);
  if (!meta) return {};
  return { title: `${meta.name} · react-pretext`, description: meta.summary };
}

export default async function EffectPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const meta = metaById(id);
  if (!meta) notFound();

  const index = METAS.findIndex((m) => m.id === id);
  const prev = METAS[(index - 1 + METAS.length) % METAS.length];
  const next = METAS[(index + 1) % METAS.length];
  const source = await readFile(path.join(process.cwd(), "lib", "effects", `${id}.tsx`), "utf8");

  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-10">
      <header className="flex items-baseline justify-between gap-6 pt-6">
        <Link href="/" className="text-[24px] italic">
          react-pretext
        </Link>
        <Link href="/" className="text-[17px] underline-offset-4 hover:underline">
          All effects
        </Link>
      </header>

      <main className="pt-14 pb-20">
        <p className="text-[17px] text-ink-2">{meta.category}</p>
        <h1 className="mt-1 text-[48px] leading-[1.05] font-medium">{meta.name}</h1>
        <p className="mt-4 max-w-[52ch] text-[20px] leading-[1.5] text-ink-2">{meta.summary}</p>

        <div className="mt-10">
          <Workbench id={id} source={source} />
        </div>

        <nav aria-label="Other effects" className="mt-16 flex justify-between gap-6 border-t border-rule pt-6 text-[18px]">
          <Link href={`/effects/${prev.id}`} className="underline-offset-4 hover:underline">
            Previous: {prev.name}
          </Link>
          <Link href={`/effects/${next.id}`} className="text-right underline-offset-4 hover:underline">
            Next: {next.name}
          </Link>
        </nav>
      </main>
    </div>
  );
}
