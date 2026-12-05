"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatFcfa } from "@/lib/pricing";

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  priceFcfa: number;
  isAvailable: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  category: Category;
  images: { id: string; url: string }[];
}

export function AdminProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [priceFcfa, setPriceFcfa] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [shortDescription, setShortDescription] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [colors, setColors] = useState("");
  const [fabrics, setFabrics] = useState("");
  const [customizable, setCustomizable] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");

    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erreur upload");
        uploaded.push(data.url);
      }
      setImageUrls((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const slug = `${name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug,
        priceFcfa: Number(priceFcfa),
        categoryId,
        shortDescription: shortDescription || undefined,
        dimensions: dimensions || undefined,
        colors: colors
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        fabrics: fabrics
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        customizable,
        isPublished,
        isAvailable: true,
        imageUrls,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erreur lors de la création.");
      setSaving(false);
      return;
    }

    setName("");
    setPriceFcfa("");
    setShortDescription("");
    setDimensions("");
    setColors("");
    setFabrics("");
    setImageUrls([]);
    setSaving(false);
    router.refresh();
  };

  const togglePublish = async (p: Product) => {
    await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    router.refresh();
  };

  const deleteProduct = async (id: string) => {
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-12">
      <form
        onSubmit={handleCreate}
        className="border border-[#E2D9CC] bg-white p-6 space-y-4"
      >
        <h2 className="font-editorial text-2xl text-[#1C1917]">
          Ajouter un meuble
        </h2>

        {error && (
          <div className="border border-red-300 bg-red-50 text-red-800 px-4 py-2 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            required
            placeholder="Nom du modèle"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-[#E2D9CC] px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            min={1000}
            placeholder="Prix en FCFA (ex: 300000)"
            value={priceFcfa}
            onChange={(e) => setPriceFcfa(e.target.value)}
            className="border border-[#E2D9CC] px-3 py-2 text-sm"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="border border-[#E2D9CC] px-3 py-2 text-sm bg-white"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={2}
          placeholder="Description courte (facultatif)"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          className="w-full border border-[#E2D9CC] px-3 py-2 text-sm"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            placeholder="Dimensions (facultatif)"
            value={dimensions}
            onChange={(e) => setDimensions(e.target.value)}
            className="border border-[#E2D9CC] px-3 py-2 text-sm"
          />
          <input
            placeholder="Couleurs (séparées par des virgules)"
            value={colors}
            onChange={(e) => setColors(e.target.value)}
            className="border border-[#E2D9CC] px-3 py-2 text-sm"
          />
          <input
            placeholder="Tissus (séparés par des virgules)"
            value={fabrics}
            onChange={(e) => setFabrics(e.target.value)}
            className="border border-[#E2D9CC] px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-wider text-[#57534E]">
            Photographies du meuble
          </label>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            className="text-sm"
          />
          {uploading && <p className="text-xs text-[#57534E]">Téléversement...</p>}
          {imageUrls.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-2">
              {imageUrls.map((url) => (
                <img
                  key={url}
                  src={url}
                  alt="Aperçu"
                  className="h-16 w-20 object-cover border border-[#E2D9CC]"
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={customizable}
              onChange={(e) => setCustomizable(e.target.checked)}
            />
            Modèle personnalisable
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Publier immédiatement
          </label>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="bg-[#1C1917] text-[#FAF7F2] px-6 py-2.5 text-sm hover:bg-[#4A3728] disabled:opacity-50"
        >
          {saving ? "Enregistrement..." : "Enregistrer le meuble"}
        </button>
      </form>

      <div className="border border-[#E2D9CC] bg-white overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-[#E2D9CC] text-xs uppercase text-[#57534E]">
            <tr>
              <th className="p-4">Modèle</th>
              <th className="p-4">Catégorie</th>
              <th className="p-4">Prix</th>
              <th className="p-4">Statut</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2D9CC]">
            {initialProducts.map((p) => (
              <tr key={p.id}>
                <td className="p-4 font-medium text-[#1C1917]">{p.name}</td>
                <td className="p-4 text-[#57534E]">{p.category.name}</td>
                <td className="p-4">{formatFcfa(p.priceFcfa)}</td>
                <td className="p-4">
                  {p.isPublished ? "Publié" : "Brouillon"}
                </td>
                <td className="p-4 text-right space-x-4">
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    className="text-xs text-[#4A3728] hover:underline"
                  >
                    {p.isPublished ? "Dépublier" : "Publier"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    className="text-xs text-red-700 hover:underline"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
