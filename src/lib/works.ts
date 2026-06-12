import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface WorkMeta {
  slug: string;
  title: string;
  medium: string;
  year: number;
  dimensions: string;
  image: string;
  featured?: boolean;
}

export interface Work extends WorkMeta {
  content: string;
}

const worksDir = path.join(process.cwd(), "content/works");

export function getAllWorks(): Work[] {
  const filenames = fs.readdirSync(worksDir);

  const works = filenames
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"))
    .map((filename) => {
      const slug = filename.replace(/\.mdx?$/, "");
      const filePath = path.join(worksDir, filename);
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(fileContent);

      return {
        slug,
        title: data.title,
        medium: data.medium,
        year: data.year,
        dimensions: data.dimensions,
        image: data.image,
        featured: data.featured ?? false,
        content,
      };
    })
    .sort((a, b) => b.year - a.year);

  return works;
}

export function getWorkBySlug(slug: string): Work | undefined {
  return getAllWorks().find((w) => w.slug === slug);
}
