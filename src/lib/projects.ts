import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface Project {
  slug: string;
  title: string;
  cover: string;
  category: "Photography" | "Film" | "Installation";
  medium?: string;
  date: string;
  displayDate?: string;
  images: string[];
  video?: string;
  content: string;
}

const projectsDir = path.join(process.cwd(), "content/projects");

export function getAllProjects(): Project[] {
  if (!fs.existsSync(projectsDir)) return [];

  const filenames = fs.readdirSync(projectsDir);

  return filenames
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"))
    .map((filename) => {
      const slug = filename.replace(/\.mdx?$/, "");
      const filePath = path.join(projectsDir, filename);
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(fileContent);

      return {
        slug,
        title: data.title,
        cover: data.cover,
        category: data.category,
        medium: data.medium,
        date: data.date,
        displayDate: data.displayDate,
        images: data.images ?? [],
        video: data.video,
        content,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getProjectBySlug(slug: string): Project | undefined {
  return getAllProjects().find((p) => p.slug === slug);
}
