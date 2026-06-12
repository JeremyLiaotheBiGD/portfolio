import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface Update {
  slug: string;
  title: string;
  status: "In Progress" | "Planning" | "Completed";
  date: string;
  images: string[];
  content: string;
}

const updatesDir = path.join(process.cwd(), "content/updates");

export function getAllUpdates(): Update[] {
  if (!fs.existsSync(updatesDir)) return [];

  const filenames = fs.readdirSync(updatesDir);

  return filenames
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"))
    .map((filename) => {
      const slug = filename.replace(/\.mdx?$/, "");
      const filePath = path.join(updatesDir, filename);
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(fileContent);

      return {
        slug,
        title: data.title,
        status: data.status,
        date: data.date,
        images: data.images ?? [],
        content: content.trim(),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getUpdateBySlug(slug: string): Update | undefined {
  return getAllUpdates().find((u) => u.slug === slug);
}
