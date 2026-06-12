import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getAllProjects, getProjectBySlug } from "@/lib/projects";

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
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

      <div className="mb-10">
        <h1 className="text-2xl font-light tracking-tight">{project.title}</h1>
        <div className="text-sm text-zinc-500 mt-2 space-x-4">
          <span>{project.medium ?? project.category}</span>
          <span>{project.displayDate ?? project.date}</span>
        </div>
        {project.content && (
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 max-w-xl whitespace-pre-line">
            {project.content}
          </p>
        )}
      </div>

      <div className="space-y-8">
        {project.images.map((src, i) => (
          <div key={i} className="relative w-full bg-zinc-100">
            <Image
              src={src}
              alt={`${project.title} – ${i + 1}`}
              width={1200}
              height={900}
              sizes="100vw"
              className="w-full h-auto"
              priority={i === 0}
            />
          </div>
        ))}
      </div>

      {project.video && (
        <div className="mt-10">
          <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
            <iframe
              src={project.video}
              title={`${project.title} video`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
}
