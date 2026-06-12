import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getAllWorks, getWorkBySlug } from "@/lib/works";

export function generateStaticParams() {
  return getAllWorks().map((w) => ({ slug: w.slug }));
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = getWorkBySlug(slug);

  if (!work) {
    notFound();
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-6 pb-24">
      <Link
        href="/"
        className="inline-block text-sm text-zinc-400 hover:text-zinc-600 transition-colors mb-8"
      >
        &larr; Back
      </Link>

      <div className="relative aspect-[4/3] w-full bg-zinc-100 mb-10">
        <Image
          src={work.image}
          alt={work.title}
          fill
          sizes="100vw"
          className="object-contain"
          priority
        />
      </div>

      <div className="space-y-4">
        <h1 className="text-2xl font-light tracking-tight">{work.title}</h1>
        <div className="text-sm text-zinc-500 space-y-1">
          <p>{work.medium}</p>
          <p>{work.year}</p>
          <p>{work.dimensions}</p>
        </div>
        {work.content && (
          <div className="pt-4 text-sm leading-relaxed text-zinc-600 max-w-lg whitespace-pre-line">
            {work.content}
          </div>
        )}
      </div>
    </div>
  );
}
