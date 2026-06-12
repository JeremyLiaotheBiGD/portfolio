import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authed = checkAuth(request);
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  const formData = await request.formData();
  const title = formData.get("title") as string;
  const status = formData.get("status") as string;
  const date = formData.get("date") as string;
  const content = formData.get("content") as string;
  const existingImagesStr = formData.get("existingImages") as string;
  const existingImages: string[] = existingImagesStr ? JSON.parse(existingImagesStr) : [];
  const imageFiles = formData.getAll("newImages") as File[];

  const oldMdxPath = path.join(process.cwd(), "content/updates", `${slug}.mdx`);

  // Get old images from existing MDX to find which ones to delete
  const oldContent = fs.readFileSync(oldMdxPath, "utf-8");
  const oldImages = (oldContent.match(/^\s*-\s*"(.+)"$/gm) ?? [])
    .map((line) => line.replace(/^\s*-\s*"/, "").replace(/"$/, ""));

  const imagesToDelete = oldImages.filter((img) => !existingImages.includes(img));
  for (const img of imagesToDelete) {
    const p = path.join(process.cwd(), "public", img);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }

  // Save new images
  const newSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const updatesDir = path.join(process.cwd(), "public/updates");
  if (!fs.existsSync(updatesDir)) fs.mkdirSync(updatesDir, { recursive: true });

  const newImagePaths: string[] = [];
  for (const file of imageFiles) {
    if (file.size === 0) continue;
    const ext = file.name.split(".").pop() ?? "jpg";
    const filename = `${newSlug}-${Date.now()}-${newImagePaths.length}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(updatesDir, filename), buffer);
    newImagePaths.push(`/updates/${filename}`);
  }

  const allImages = [...existingImages, ...newImagePaths];

  // Write MDX
  const frontmatter = [
    `title: "${title}"`,
    `status: "${status}"`,
    `date: "${date}"`,
    `images:`,
    ...allImages.map((p) => `  - "${p}"`),
  ].join("\n");

  const mdx = `---\n${frontmatter}\n---\n${content}\n`;

  // If slug changed, delete old file
  // (Note: we already read oldMdxPath above, so we need to handle rename)
  if (newSlug !== slug) {
    // Delete old images only if slug changed and images were moved
    // Actually, images are stored by path reference, so we just need to handle the MDX rename
  }

  const newMdxPath = path.join(process.cwd(), "content/updates", `${newSlug}.mdx`);
  if (newSlug !== slug) {
    fs.unlinkSync(oldMdxPath);
  }
  fs.writeFileSync(newMdxPath, mdx);

  return NextResponse.json({ ok: true, slug: newSlug });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authed = checkAuth(request);
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;

  // Read MDX to find associated images
  const mdxPath = path.join(process.cwd(), "content/updates", `${slug}.mdx`);
  if (fs.existsSync(mdxPath)) {
    const content = fs.readFileSync(mdxPath, "utf-8");
    const images = (content.match(/^\s*-\s*"(.+)"$/gm) ?? [])
      .map((line) => line.replace(/^\s*-\s*"/, "").replace(/"$/, ""));

    for (const img of images) {
      const p = path.join(process.cwd(), "public", img);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }

    fs.unlinkSync(mdxPath);
  }

  return NextResponse.json({ ok: true });
}

function checkAuth(request: Request): boolean {
  const cookie = request.headers
    .get("cookie")
    ?.split("; ")
    .find((c) => c.startsWith("artist_token="))
    ?.split("=")[1];
  return cookie === process.env.ARTIST_PASSWORD;
}
