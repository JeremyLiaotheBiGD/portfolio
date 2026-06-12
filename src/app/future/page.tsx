"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Update {
  slug: string;
  title: string;
  status: string;
  date: string;
  images: string[];
  content: string;
}

const STATUS_OPTIONS = ["In Progress", "Planning", "Completed"];

export default function FuturePage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [showNewForm, setShowNewForm] = useState(false);
  const [editing, setEditing] = useState<Update | null>(null);
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUpdates = useCallback(async () => {
    const res = await fetch("/api/updates");
    if (res.ok) setUpdates(await res.json());
  }, []);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/auth/check");
      if (res.ok) {
        const data = await res.json();
        setAuthenticated(data.authenticated);
      }
      await fetchUpdates();
      setLoading(false);
    })();
  }, [fetchUpdates]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
  }

  if (loading) return null;

  return (
    <div className="w-full max-w-2xl mx-auto px-6 pb-24">
      <section className="py-16 md:py-24">
        <h1 className="text-3xl md:text-4xl font-light tracking-tight">Future</h1>
        <p className="mt-4 text-sm text-zinc-500 leading-relaxed">
          Work in progress — projects I&apos;m currently exploring and developing.
        </p>
      </section>

      {/* Auth controls */}
      <div className="mb-10 flex items-center gap-4">
        {authenticated ? (
          <>
            <button
              onClick={() => setShowNewForm(true)}
              className="px-4 py-1.5 text-sm bg-zinc-900 text-white hover:bg-zinc-800 transition-colors"
            >
              + New Update
            </button>
            <button
              onClick={handleLogout}
              className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              Lock
            </button>
          </>
        ) : (
          <Link
            href="/future/login"
            className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors tracking-wide"
          >
            Artist Place
          </Link>
        )}
      </div>

      {/* New update form */}
      {showNewForm && (
        <UpdateForm
          onSave={async (data) => {
            await fetch("/api/updates", { method: "POST", body: data });
            setShowNewForm(false);
            fetchUpdates();
          }}
          onCancel={() => setShowNewForm(false)}
        />
      )}

      {/* Edit form */}
      {editing && (
        <UpdateForm
          initial={editing}
          onSave={async (data) => {
            await fetch(`/api/updates/${editing.slug}`, {
              method: "PUT",
              body: data,
            });
            setEditing(null);
            fetchUpdates();
          }}
          onCancel={() => setEditing(null)}
        />
      )}

      {/* Updates list */}
      <div className="space-y-14">
        {updates.map((update) => (
          <div key={update.slug} className="space-y-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-medium text-zinc-900">
                {update.title}
              </h2>
              <span className="text-xs text-zinc-400 border border-zinc-200 px-2 py-0.5 rounded-full">
                {update.status}
              </span>
              <span className="text-xs text-zinc-400">{update.date}</span>
              {authenticated && (
                <span className="flex gap-2 ml-auto">
                  <button
                    onClick={() => setEditing(update)}
                    className="text-xs text-zinc-400 hover:text-zinc-700"
                  >
                    edit
                  </button>
                  <button
                    onClick={() => setDeleteSlug(update.slug)}
                    className="text-xs text-zinc-400 hover:text-red-500"
                  >
                    delete
                  </button>
                </span>
              )}
            </div>

            {/* Images */}
            {update.images.length > 0 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {update.images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt=""
                    className="h-40 w-auto object-cover"
                  />
                ))}
              </div>
            )}

            <p className="text-sm text-zinc-600 leading-relaxed">
              {update.content}
            </p>

            {/* Delete confirm */}
            {deleteSlug === update.slug && (
              <div className="flex items-center gap-3 text-xs">
                <span className="text-zinc-500">Delete this update?</span>
                <button
                  onClick={async () => {
                    await fetch(`/api/updates/${update.slug}`, {
                      method: "DELETE",
                    });
                    setDeleteSlug(null);
                    fetchUpdates();
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  Yes
                </button>
                <button
                  onClick={() => setDeleteSlug(null)}
                  className="text-zinc-400 hover:text-zinc-600"
                >
                  No
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-16 pt-8 border-t border-zinc-100">
        <p className="text-xs text-zinc-400">
          This page is updated as projects evolve. Check back for updates.
        </p>
      </div>
    </div>
  );
}

function UpdateForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Update;
  onSave: (data: FormData) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [status, setStatus] = useState(initial?.status ?? "In Progress");
  const [date, setDate] = useState(initial?.date ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [existingImages, setExistingImages] = useState<string[]>(
    initial?.images ?? []
  );
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  function handleAddImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setNewImageFiles((prev) => [...prev, ...files]);
    const previews = files.map((f) => URL.createObjectURL(f));
    setNewImagePreviews((prev) => [...prev, ...previews]);
  }

  function removeExistingImage(i: number) {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== i));
  }

  function removeNewImage(i: number) {
    URL.revokeObjectURL(newImagePreviews[i]);
    setNewImageFiles((prev) => prev.filter((_, idx) => idx !== i));
    setNewImagePreviews((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const fd = new FormData();
    fd.append("title", title);
    fd.append("status", status);
    fd.append("date", date);
    fd.append("content", content);

    if (initial) {
      fd.append("existingImages", JSON.stringify(existingImages));
      newImageFiles.forEach((f) => fd.append("newImages", f));
    } else {
      newImageFiles.forEach((f) => fd.append("images", f));
    }

    await onSave(fd);
    setSaving(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-12 p-6 border border-zinc-200 space-y-4"
    >
      <h3 className="text-sm font-medium text-zinc-900">
        {initial ? "Edit Update" : "New Update"}
      </h3>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        required
        className="w-full px-3 py-1.5 text-sm border border-zinc-200 outline-none focus:border-zinc-400"
      />

      <div className="flex gap-4">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-1.5 text-sm border border-zinc-200 outline-none bg-transparent"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="month"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="px-3 py-1.5 text-sm border border-zinc-200 outline-none focus:border-zinc-400"
        />
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Description..."
        rows={4}
        className="w-full px-3 py-1.5 text-sm border border-zinc-200 outline-none focus:border-zinc-400 resize-y"
      />

      {/* Existing images (edit mode) */}
      {existingImages.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-zinc-500">Existing images:</p>
          <div className="flex gap-2 flex-wrap">
            {existingImages.map((img, i) => (
              <div key={i} className="relative group">
                <img src={img} alt="" className="h-20 w-auto object-cover" />
                <button
                  type="button"
                  onClick={() => removeExistingImage(i)}
                  className="absolute top-0 right-0 bg-red-500 text-white text-xs px-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  x
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New image previews */}
      {newImagePreviews.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {newImagePreviews.map((preview, i) => (
            <div key={i} className="relative group">
              <img src={preview} alt="" className="h-20 w-auto object-cover" />
              <button
                type="button"
                onClick={() => removeNewImage(i)}
                className="absolute top-0 right-0 bg-red-500 text-white text-xs px-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                x
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Image upload */}
      <div>
        <label className="inline-block px-4 py-1.5 text-xs border border-zinc-300 text-zinc-600 cursor-pointer hover:bg-zinc-50 transition-colors">
          + Add Images
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleAddImages}
            className="hidden"
          />
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-1.5 text-sm bg-zinc-900 text-white hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-1.5 text-sm border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
