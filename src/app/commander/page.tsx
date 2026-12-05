import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CheckoutForm } from "@/components/CheckoutForm";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CommanderPage(props: {
  searchParams: Promise<{
    productId?: string;
    qty?: string;
    color?: string;
    fabric?: string;
    notes?: string;
  }>;
}) {
  const sp = await props.searchParams;
  const product = sp.productId
    ? await prisma.product.findFirst({
        where: { id: sp.productId, isPublished: true, isAvailable: true },
      })
    : null;

  const quantity = Math.max(1, Number(sp.qty || "1") || 1);
  const deliveryFeeFcfa = Number(process.env.DEFAULT_DELIVERY_FEE || "0") || 0;

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto w-full px-5 sm:px-8 py-14">
        <h1 className="font-editorial text-4xl text-[#1C1917] mb-10">
          Finaliser la commande
        </h1>

        {!product ? (
          <div className="border border-[#E2D9CC] bg-[#EFE9DF]/40 p-10 text-center space-y-4">
            <p className="text-sm text-[#57534E]">
              Aucun modèle sélectionné pour le moment.
            </p>
            <Link
              href="/collections"
              className="inline-block bg-[#1C1917] text-[#FAF7F2] px-6 py-3 text-sm"
            >
              Découvrir nos collections
            </Link>
          </div>
        ) : (
          <CheckoutForm
            product={{
              id: product.id,
              name: product.name,
              priceFcfa: product.priceFcfa,
            }}
            quantity={quantity}
            selectedColor={sp.color}
            selectedFabric={sp.fabric}
            customizationNotes={sp.notes}
            deliveryFeeFcfa={deliveryFeeFcfa}
          />
        )}
      </main>
      <Footer />
    </>
  );
}
