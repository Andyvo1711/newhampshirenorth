import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllCategories, getCategoryMeta } from "@/lib/categories";
import { getArticlesByCategory } from "@/lib/articles";
import { paginate, DEFAULT_PAGE_SIZE } from "@/lib/pagination";
import { buildMetadata } from "@/lib/metadata";
import { formatDateShort } from "@/lib/dates";
import SafeImage from "@/components/SafeImage";
import SectionLabel from "@/components/SectionLabel";
import ArticleList from "@/components/ArticleList";
import Pagination from "@/components/Pagination";
import type { Category, Article } from "@/types/article";

export function generateStaticParams() {
  return getAllCategories().map((category) => ({ category: category.slug }));
}

interface PageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const meta = getCategoryMeta(category);
  if (!meta) {
    return buildMetadata({ title: "Section Not Found", description: "This section could not be found.", path: `/category/${category}` });
  }
  return buildMetadata({ title: meta.label, description: meta.description, path: `/category/${meta.slug}` });
}

type HeroTone = { bg: string; title: string; body: string; label: string; meta: string; border: string };

const LIGHT: HeroTone = { bg: "bg-snow", title: "text-ink group-hover:text-copper", body: "text-ink-soft", label: "text-copper", meta: "text-ink-soft/70", border: "border-granite/25" };
const FROST: HeroTone = { ...LIGHT, bg: "bg-frost" };
const DARK = (bg: string): HeroTone => ({ bg, title: "text-frost group-hover:text-amber", body: "text-frost/70", label: "text-amber", meta: "text-mist", border: "border-line-dark" });

const HERO_TONES: Partial<Record<Category, HeroTone>> = {
  "new-hampshire": LIGHT,
  politics: FROST,
  business: DARK("bg-slate"),
  technology: DARK("bg-slate"),
  environment: DARK("bg-night"),
  travel: LIGHT,
  "beauty-wellness": FROST,
  sports: LIGHT,
  culture: DARK("bg-pine-dark"),
  opinion: FROST,
};

const HERO_LABELS: Partial<Record<Category, string>> = {
  politics: "Lead Policy Story",
  environment: "White Mountains Dispatch",
  opinion: "Featured Essay",
};

function CategoryHero({ category, featured }: { category: Category; featured: Article }) {
  const tone = HERO_TONES[category];
  if (!tone) return null;
  const label = HERO_LABELS[category] ?? featured.location ?? "New Hampshire";

  return (
    <div className={`border-b ${tone.border} ${tone.bg} py-12 lg:py-16`}>
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <Link href={`/article/${featured.slug}`} className="group grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
          <div className="relative aspect-[3/2] w-full overflow-hidden bg-granite/30">
            <SafeImage src={featured.image} alt={featured.title} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
          </div>
          <div className="flex flex-col justify-center">
            <p className={`mono-label text-[11px] ${tone.label}`}>{label}</p>
            <h2 className={`mt-3 font-serif text-3xl leading-tight transition sm:text-4xl ${tone.title}`}>{featured.title}</h2>
            <p className={`mt-4 max-w-lg font-sans text-base leading-relaxed ${tone.body}`}>{featured.excerpt}</p>
            <p className={`mono-label mt-5 text-[10px] ${tone.meta}`}>
              {featured.author} &middot; {formatDateShort(featured.date)} &middot; {featured.readingTime} min
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { category: categorySlug } = await params;
  const { page } = await searchParams;
  const meta = getCategoryMeta(categorySlug);
  if (!meta) notFound();

  const articles = getArticlesByCategory(meta.slug);
  const pinned = articles.find((article) => article.featured);
  const [featured, ...rest] = pinned ? [pinned, ...articles.filter((article) => article !== pinned)] : articles;
  const result = paginate(rest, page, DEFAULT_PAGE_SIZE);

  return (
    <div>
      <div className="border-b border-line-dark bg-slate">
        <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-8">
          <p className="mono-label text-[11px] text-amber">
            {meta.label}
            {meta.technicalLabel !== meta.label ? ` · ${meta.technicalLabel}` : ""}
          </p>
          <h1 className="mt-2 font-serif text-4xl text-frost sm:text-5xl">{meta.label}</h1>
          <p className="mt-3 max-w-2xl pb-8 font-sans text-sm leading-relaxed text-frost/70">{meta.subtitle}</p>
        </div>
      </div>

      {featured ? <CategoryHero category={meta.slug} featured={featured} /> : null}

      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
        <ArticleList articles={result.items} emptyMessage="More stories from this section are on the way." />
        <Pagination result={result} basePath={`/category/${meta.slug}`} />
      </div>
    </div>
  );
}
