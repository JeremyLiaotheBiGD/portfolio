import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getAllUpdates } from "@/lib/updates";

export async function GET() {
  const updates = getAllUpdates();
  return NextResponse.json(updates);
}

export async function POST(request: Request) {
  const authed = checkAuth(request);
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const title = formData.get("title") as string;
  const status = formData.get("status") as string;
  const date = formData.get("date") as string;
  const content = formData.get("content") as string;
  const imageFiles = formData.getAll("images") as File[];

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  // Save images
  const updatesDir = path.join(process.cwd(), "public/updates");
  if (!fs.existsSync(updatesDir)) fs.mkdirSync(updatesDir, { recursive: true });

  const imagePaths: string[] = [];
  for (const file of imageFiles) {
    if (file.size === 0) continue;
    const ext = file.name.split(".").pop() ?? "jpg";
    const filename = `${slug}-${Date.now()}-${imagePaths.length}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(updatesDir, filename), buffer);
    imagePaths.push(`/updates/${filename}`);
  }

  // Create MDX
  const mdxPath = path.join(process.cwd(), "content/updates", `${slug}.mdx`);
  const frontmatter = [
    `title: "${title}"`,
    `status: "${status}"`,
    `date: "${date}"`,
    `images:`,
    ...imagePaths.map((p) => `  - "${p}"`),
  ].join("\n");

  const mdx = `---\n${frontmatter}\n---\n${content}\n`;
  fs.writeFileSync(mdxPath, mdx);

  return NextResponse.json({ ok: true, slug });
}

function checkAuth(request: Request): boolean {
  const cookie = request.headers
    .get("cookie")
    ?.split("; ")
    .find((c) => c.startsWith("artist_token="))
    ?.split("=")[1];
  return cookie === process.env.ARTIST_PASSWORD;
}
