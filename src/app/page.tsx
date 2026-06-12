import Link from "next/link";
import Image from "next/image";
import { getAllProjects } from "@/lib/projects";

export default function Home() {
  const projects = getAllProjects();

  return (
    <div className="w-full max-w-5xl mx-auto px-6">
      <section className="py-16 md:py-24">
        <h1 className="text-4xl md:text-5xl font-light tracking-tight leading-tight">
          Jeremy Liao
        </h1>
        <p className="mt-4 text-lg text-zinc-500 max-w-md leading-relaxed">
          Understanding the world through art.
        </p>
      </section>

      <section className="pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="group block"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
                <Image
                  src={project.cover.replace("/works/", "/works/thumbnails/")}
                  alt={project.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-3">
                <h2 className="text-sm font-medium">{project.title}</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {project.medium ?? project.category} &mdash;{" "}
                  {project.displayDate ?? project.date}
                </p>
              </div>
            </Link>
          ))}
        </div>
        {projects.length === 0 && (
          <div className="text-center py-24 text-zinc-400">
            <p className="text-lg">No projects yet.</p>
            <p className="text-sm mt-2">
              Add .mdx files to the content/projects directory.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
