import { Gallery } from "./palette/Gallery";
import { METAS } from "./palette/metas";

const GITHUB = "https://github.com/iksnerd/react-pretext";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-10">
      <header className="flex items-baseline justify-between gap-6 pt-6">
        <span className="text-[24px] italic">react-pretext</span>
        <a href={GITHUB} className="text-[17px] underline-offset-4 hover:underline">
          GitHub
        </a>
      </header>

      <main className="pt-14 pb-20">
        <h1 className="max-w-[18ch] text-[clamp(40px,6vw,72px)] leading-[1.02] font-medium">
          A palette of text effects
        </h1>
        <p className="mt-5 max-w-[48ch] text-[21px] leading-[1.5] text-ink-2">
          {METAS.length} effects, each one a file you copy into your app. They find their line breaks
          with pretext, so none of them reads the DOM to lay text out.
        </p>
        <div className="mt-12">
          <Gallery />
        </div>
      </main>

      <footer className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t border-rule py-8 text-[16px] text-ink-2">
        <p>
          Built on{" "}
          <a href="https://github.com/chenglou/pretext" className="underline underline-offset-4 hover:text-ink">
            @chenglou/pretext
          </a>
          . MIT licensed.
        </p>
        <a href={GITHUB} className="underline underline-offset-4 hover:text-ink">
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
