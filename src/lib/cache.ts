import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Invalide immédiatement le cache des pages publiques après une modification admin.
 */
export function revalidateCatalog(slug?: string) {
  revalidateTag("catalog");
  revalidatePath("/");
  revalidatePath("/collections");
  revalidatePath("/realisations");
  if (slug) {
    revalidatePath(`/produits/${slug}`);
  }
}
