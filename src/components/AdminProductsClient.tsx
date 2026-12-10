"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { upload as blobUpload } from "@vercel/blob/client";
import { FolderPlus, Pencil, Trash2, Upload, X } from "lucide-react";
import { formatFcfa } from "@/lib/pricing";
import { isVideoUrl } from "@/lib/media";

interface Category {
  id: string;
  name: string;
  productCount?: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  priceFcfa: number;
  dimensions: string | null;
  colors: string[];
  fabrics: string[];
  customizable: boolean;
  isAvailable: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  categoryId: string;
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [priceFcfa, setPriceFcfa] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [shortDescription, setShortDescription] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [colors, setColors] = useState("");
  const [fabrics, setFabrics] = useState("");
  const [customizable, setCustomizable] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Gestion des catégories & filtrage par catégorie
  const [activeCategoryId, setActiveCategoryId] = useState<string>("ALL");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState("");

  const groupedProducts = useMemo(() => {
    const targetCategories =
      activeCategoryId === "ALL"
        ? categories
        : categories.filter((c) => c.id === activeCategoryId);

    return targetCategories
      .map((cat) => ({
        category: cat,
        items: initialProducts.filter((p) => p.categoryId === cat.id),
      }))
      .filter((group) => activeCategoryId !== "ALL" || group.items.length > 0);
  }, [activeCategoryId, categories, initialProducts]);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) return;
    setCreatingCategory(true);
    setCategoryError("");

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmed,
          sortOrder: categories.length + 1,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCategoryError(data.error || "Impossible de créer la catégorie.");
        setCreatingCategory(false);
        return;
      }

      setNewCategoryName("");
      if (data.category?.id) {
        setCategoryId(data.category.id);
      }
      setCreatingCategory(false);
      router.refresh();
    } catch {
      setCategoryError("Erreur réseau.");
      setCreatingCategory(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setPriceFcfa("");
    setCategoryId(categories[0]?.id || "");
    setShortDescription("");
    setDimensions("");
    setColors("");
    setFabrics("");
    setCustomizable(false);
    setIsAvailable(true);
    setIsPublished(true);
    setIsFeatured(false);
    setImageUrls([]);
    setError("");
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setPriceFcfa(String(p.priceFcfa));
    setCategoryId(p.categoryId);
    setShortDescription(p.shortDescription || "");
    setDimensions(p.dimensions || "");
    setColors(p.colors.join(", "));
    setFabrics(p.fabrics.join(", "));
    setCustomizable(p.customizable);
    setIsAvailable(p.isAvailable);
    setIsPublished(p.isPublished);
    setIsFeatured(p.isFeatured);
    setImageUrls(p.images.map((img) => img.url));
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const uploadSingleFile = async (file: File): Promise<string> => {
    // Essayer d'abord l'upload direct Vercel Blob (supporte les vidéos > 4,5 Mo)
    try {
      const blob = await blobUpload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload/blob",
      });
      return blob.url;
    } catch {
      // Fallback sur la route serveur (dev local ou petit fichier)
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors du téléversement.");
      }
      return data.url as string;
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");

    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadSingleFile(file);
        uploaded.push(url);
      }
      setImageUrls((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur upload.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeMedia = (urlToRemove: string) => {
    setImageUrls((prev) => prev.filter((u) => u !== urlToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const parsedColors = colors
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedFabrics = fabrics
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingId) {
        const res = await fetch(`/api/admin/products/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            priceFcfa: Number(priceFcfa),
            categoryId,
            shortDescription: shortDescription.trim() || null,
            dimensions: dimensions.trim() || null,
            colors: parsedColors,
            fabrics: parsedFabrics,
            customizable,
            isAvailable,
            isPublished,
            isFeatured,
            imageUrls,
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || "Erreur lors de la mise à jour.");
          setSaving(false);
          return;
        }
      } else {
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
            shortDescription: shortDescription.trim() || undefined,
            dimensions: dimensions.trim() || undefined,
            colors: parsedColors,
            fabrics: parsedFabrics,
            customizable,
            isPublished,
            isAvailable,
            isFeatured,
            imageUrls,
          }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || "Erreur lors de la création.");
          setSaving(false);
          return;
        }
      }

      resetForm();
      setSaving(false);
      router.refresh();
    } catch {
      setError("Erreur réseau.");
      setSaving(false);
    }
  };

  const togglePublish = async (p: Product) => {
    setError("");
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    if (!res.ok) {
      setError("Impossible de modifier le statut de publication.");
      return;
    }
    router.refresh();
  };

  const deleteProduct = async (p: Product) => {
    if (!window.confirm(`Supprimer définitivement « ${p.name} » ?`)) {
      return;
    }
    setError("");
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Impossible de supprimer ce produit.");
      return;
    }
    if (editingId === p.id) {
      resetForm();
    }
    router.refresh();
  };

  return (
    <div className="space-y-12">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E2D9CC] bg-white p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-editorial text-2xl text-[#1C1917]">
            {editingId ? "Modifier le meuble" : "Ajouter un meuble"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[#57534E] hover:text-[#1C1917] underline"
            >
              Annuler la modification
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 text-red-800 px-4 py-2.5 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            required
            placeholder="Nom du modèle"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-[#E2D9CC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
          />
          <input
            required
            type="number"
            min={1000}
            placeholder="Prix en FCFA (ex: 300000)"
            value={priceFcfa}
            onChange={(e) => setPriceFcfa(e.target.value)}
            className="rounded-lg border border-[#E2D9CC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-lg border border-[#E2D9CC] px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#4A3728]"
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
          className="w-full rounded-lg border border-[#E2D9CC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            placeholder="Dimensions (facultatif)"
            value={dimensions}
            onChange={(e) => setDimensions(e.target.value)}
            className="rounded-lg border border-[#E2D9CC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
          />
          <input
            placeholder="Couleurs (séparées par des virgules)"
            value={colors}
            onChange={(e) => setColors(e.target.value)}
            className="rounded-lg border border-[#E2D9CC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
          />
          <input
            placeholder="Tissus (séparés par des virgules)"
            value={fabrics}
            onChange={(e) => setFabrics(e.target.value)}
            className="rounded-lg border border-[#E2D9CC] px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
          />
        </div>

        {/* Téléchargement photo ou vidéo */}
        <div className="space-y-3">
          <label className="block text-xs uppercase tracking-wider text-[#57534E]">
            Photos &amp; vidéos du meuble
          </label>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
            onChange={handleUpload}
            className="hidden"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-[#EFE9DF] border border-[#E2D9CC] text-[#1C1917] px-5 py-2.5 text-sm font-medium hover:bg-[#E2D9CC] transition-colors disabled:opacity-50"
            >
              <Upload className="w-4 h-4 text-[#4A3728]" />
              {uploading
                ? "Téléchargement en cours..."
                : "Télécharger une image ou vidéo"}
            </button>
            <span className="text-xs text-[#57534E]">
              JPG, PNG, WebP (max 10 Mo) &bull; MP4, WebM, MOV (max 50 Mo)
            </span>
          </div>

          {imageUrls.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-2">
              {imageUrls.map((url) => (
                <div
                  key={url}
                  className="relative h-20 w-24 rounded-lg border border-[#E2D9CC] bg-[#FAF7F2] overflow-hidden"
                >
                  {isVideoUrl(url) ? (
                    <video
                      src={url}
                      muted
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={url}
                      alt="Aperçu"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removeMedia(url)}
                    aria-label="Retirer ce média"
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#1C1917]/80 text-white flex items-center justify-center hover:bg-red-700"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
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
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
            />
            Disponible à la commande
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Publié sur le site
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Mettre en avant (Phare)
          </label>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-full bg-[#4A3728] text-[#FAF7F2] px-6 py-2.5 text-sm font-medium hover:bg-[#1C1917] transition-colors disabled:opacity-50"
        >
          {saving
            ? "Enregistrement..."
            : editingId
            ? "Mettre à jour le meuble"
            : "Enregistrer le meuble"}
        </button>
      </form>

      {/* Gestion & séparation par catégories */}
      <section className="rounded-xl border border-[#E2D9CC] bg-white p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2D9CC] pb-4">
          <div>
            <h2 className="font-editorial text-2xl text-[#1C1917]">
              Catégories &amp; Catalogue ({initialProducts.length})
            </h2>
            <p className="text-xs text-[#57534E]">
              Ajoutez des catégories et filtrez vos modèles par catégorie.
            </p>
          </div>

          <form onSubmit={handleCreateCategory} className="flex items-center gap-2">
            <input
              type="text"
              required
              minLength={2}
              placeholder="Nouvelle catégorie (ex: Tables basses)"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="rounded-full border border-[#E2D9CC] bg-[#FAF7F2] px-4 py-2 text-sm w-64 focus:outline-none focus:border-[#4A3728]"
            />
            <button
              type="submit"
              disabled={creatingCategory}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4A3728] text-[#FAF7F2] px-4 py-2 text-xs font-medium hover:bg-[#1C1917] transition-colors disabled:opacity-50"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              {creatingCategory ? "Ajout..." : "Ajouter"}
            </button>
          </form>
        </div>

        {categoryError && (
          <div className="rounded-lg border border-red-300 bg-red-50 text-red-800 px-4 py-2 text-sm">
            {categoryError}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategoryId("ALL")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium border transition-colors ${
              activeCategoryId === "ALL"
                ? "bg-[#4A3728] text-[#FAF7F2] border-[#4A3728]"
                : "bg-[#FAF7F2] border-[#E2D9CC] text-[#1C1917] hover:border-[#4A3728]"
            }`}
          >
            Toutes ({initialProducts.length})
          </button>
          {categories.map((cat) => {
            const count = initialProducts.filter(
              (p) => p.categoryId === cat.id
            ).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategoryId(cat.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium border transition-colors ${
                  activeCategoryId === cat.id
                    ? "bg-[#4A3728] text-[#FAF7F2] border-[#4A3728]"
                    : "bg-[#FAF7F2] border-[#E2D9CC] text-[#1C1917] hover:border-[#4A3728]"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Liste des produits séparés par catégorie */}
      {groupedProducts.length === 0 ? (
        <div className="rounded-xl border border-[#E2D9CC] bg-white p-10 text-center text-sm text-[#57534E]">
          Aucun modèle dans cette catégorie pour le moment.
        </div>
      ) : (
        <div className="space-y-8">
          {groupedProducts.map(({ category, items }) => (
            <div
              key={category.id}
              className="rounded-xl border border-[#E2D9CC] bg-white overflow-hidden"
            >
              <div className="bg-[#EFE9DF]/60 border-b border-[#E2D9CC] px-5 py-3 flex items-center justify-between">
                <h3 className="font-editorial text-xl text-[#1C1917]">
                  {category.name}
                </h3>
                <span className="text-xs text-[#57534E]">
                  {items.length} modèle{items.length > 1 ? "s" : ""}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="p-6 text-sm text-[#57534E]">
                  Aucun modèle enregistré dans cette catégorie.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-[#E2D9CC] text-xs uppercase text-[#57534E]">
                      <tr>
                        <th className="p-4">Modèle</th>
                        <th className="p-4">Prix</th>
                        <th className="p-4">Statut</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2D9CC]">
                      {items.map((p) => {
                        const thumb = p.images[0]?.url;
                        return (
                          <tr key={p.id}>
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="h-12 w-14 shrink-0 rounded-md bg-[#FAF7F2] border border-[#E2D9CC] overflow-hidden flex items-center justify-center">
                                  {thumb ? (
                                    isVideoUrl(thumb) ? (
                                      <video
                                        src={thumb}
                                        muted
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <img
                                        src={thumb}
                                        alt={p.name}
                                        className="h-full w-full object-contain p-0.5"
                                      />
                                    )
                                  ) : (
                                    <span className="text-[10px] text-[#57534E]">
                                      —
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <p className="font-medium text-[#1C1917]">
                                    {p.name}
                                  </p>
                                  {p.isFeatured && (
                                    <span className="text-[10px] uppercase tracking-wider text-[#B85D3B]">
                                      Modèle phare
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="p-4 whitespace-nowrap">
                              {formatFcfa(p.priceFcfa)}
                            </td>
                            <td className="p-4">
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-xs ${
                                  p.isPublished
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "bg-[#EFE9DF] text-[#57534E]"
                                }`}
                              >
                                {p.isPublished ? "Publié" : "Brouillon"}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-3 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => startEdit(p)}
                                className="inline-flex items-center gap-1 text-xs text-[#1C1917] hover:text-[#B85D3B]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Modifier
                              </button>
                              <button
                                type="button"
                                onClick={() => togglePublish(p)}
                                className="text-xs text-[#4A3728] hover:underline"
                              >
                                {p.isPublished ? "Dépublier" : "Publier"}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(p)}
                                className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Supprimer
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
