import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import SectionLabel from "@/components/SectionLabel";
import { formatDateShort } from "@/lib/dates";
import type { Article } from "@/types/article";

interface GraniteStateProps {
  featured: Article;
  rows: Article[];
}

export default function GraniteState({ featured, rows }: GraniteStateProps) {
  return (
    <section className="bg-snow" aria-labelledby="granite-state-heading">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="border-b border-granite/25 pb-6">
          <p className="mono-label text-[11px] text-copper">The Granite State</p>
          <h2 id="granite-state-heading" className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
            Built on hard ground. Shaped by independent communities.
          </h2>
        </div>

        <Link href={`/article/${featured.slug}`} className="group mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div className="relative aspect-[3/2] w-full overflow-hidden bg-granite/20">
            <SafeImage
              src={featured.image}
              alt={featured.title}
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col justify-center">
            <SectionLabel category={featured.category} location={featured.location} />
            <h3 className="mt-3 font-serif text-4xl leading-tight text-ink transition group-hover:text-copper sm:text-5xl">
              {featured.title}
            </h3>
            <p className="mt-5 max-w-xl font-sans text-base leading-relaxed text-ink-soft">{featured.excerpt}</p>
            <p className="mono-label mt-5 text-[10px] text-ink-soft/70">
              {featured.author} &middot; {formatDateShort(featured.date)} &middot; {featured.readingTime} min
            </p>
          </div>
        </Link>

        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-granite/25 pt-10 sm:grid-cols-3">
          {rows.map((article) => (
            <Link key={article.slug} href={`/article/${article.slug}`} className="group block">
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-granite/20">
                <SafeImage src={article.image} alt={article.title} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="mt-3">
                <SectionLabel category={article.category} location={article.location} />
                <h4 className="mt-1.5 font-serif text-xl leading-snug text-ink transition group-hover:text-copper">{article.title}</h4>
                <p className="mono-label mt-2 text-[10px] text-ink-soft/70">{formatDateShort(article.date)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
