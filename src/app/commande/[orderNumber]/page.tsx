import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { OrderReceiptUploader } from "@/components/OrderReceiptUploader";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/pricing";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";
import { buildWavePaymentLink } from "@/lib/wave";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage(props: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ retour?: string }>;
}) {
  const [{ orderNumber }, sp] = await Promise.all([
    props.params,
    props.searchParams,
  ]);
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      paymentEvents: {
        where: { eventType: "RECEIPT_UPLOADED" },
        orderBy: { processedAt: "desc" },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const initialReceipts = order.paymentEvents
    .map((ev) => {
      const payload = ev.rawPayload as { receiptUrl?: string } | null;
      return payload?.receiptUrl
        ? { id: ev.id, url: payload.receiptUrl }
        : null;
    })
    .filter((r): r is { id: string; url: string } => Boolean(r));

  const isWaveError = sp.retour === "echec";

  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto w-full px-5 sm:px-8 py-16 space-y-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#B85D3B]">
            Suivi de commande
          </p>
          <h1 className="font-editorial text-4xl text-[#1C1917] mt-1">
            Commande {order.orderNumber}
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Statut actuel :{" "}
            <span className="font-medium text-[#1C1917]">
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </p>
        </div>

        {order.status === "AWAITING_PAYMENT" && (
          <div className="rounded-xl border border-[#1DC3FF]/50 bg-[#EFFBFF] p-5 sm:p-6 space-y-4 text-sm text-[#1C1917]">
            {isWaveError ? (
              <p>
                Le paiement Wave de{" "}
                <strong>{formatFcfa(order.depositExpectedFcfa)}</strong> n&apos;a pas
                abouti ou a été annulé. Vous pouvez réessayer ci-dessous :
              </p>
            ) : order.waveCheckoutId ? (
              <p>
                En attente de confirmation du paiement Wave de{" "}
                <strong>{formatFcfa(order.depositExpectedFcfa)}</strong>. La
                commande sera confirmée automatiquement dès validation par Wave.
              </p>
            ) : (
              <div className="space-y-2">
                <p className="font-medium text-[#0A2540]">
                  1. Réglez votre acompte de 50 % (
                  <strong>{formatFcfa(order.depositExpectedFcfa)}</strong>) via
                  Wave :
                </p>
                <p className="text-xs text-[#57534E]">
                  2. Faites une capture d&apos;écran du reçu Wave puis envoyez-la
                  juste en dessous pour lancer la fabrication.
                </p>
              </div>
            )}

            {!order.waveCheckoutId && (
              <a
                href={buildWavePaymentLink(order.depositExpectedFcfa)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1DC3FF] text-[#0A2540] px-6 py-3.5 text-sm font-semibold shadow-sm hover:bg-[#14B0EB] transition-colors"
              >
                <img
                  src="/images/wave.png"
                  alt="Wave"
                  className="w-6 h-6 rounded-md object-contain"
                />
                Payer {formatFcfa(order.depositExpectedFcfa)} avec Wave
              </a>
            )}
          </div>
        )}

        {order.status === "AWAITING_PAYMENT" && (
          <OrderReceiptUploader
            orderNumber={order.orderNumber}
            depositExpectedFcfa={order.depositExpectedFcfa}
            initialReceipts={initialReceipts}
          />
        )}

        <div className="rounded-xl border border-[#E2D9CC] bg-white p-6 space-y-4 text-sm">
          <h2 className="font-editorial text-2xl text-[#1C1917]">Détails</h2>
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between border-b border-[#E2D9CC] pb-3"
            >
              <div>
                <p className="font-medium text-[#1C1917]">
                  {item.productName} × {item.quantity}
                </p>
                {item.selectedColor && (
                  <p className="text-xs text-[#57534E]">
                    Couleur : {item.selectedColor}
                  </p>
                )}
                {item.selectedFabric && (
                  <p className="text-xs text-[#57534E]">
                    Tissu : {item.selectedFabric}
                  </p>
                )}
              </div>
              <span>{formatFcfa(item.lineTotalFcfa)}</span>
            </div>
          ))}

          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between">
              <span className="text-[#57534E]">Montant total</span>
              <span className="font-medium">{formatFcfa(order.totalFcfa)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E]">Acompte attendu (50 %)</span>
              <span>{formatFcfa(order.depositExpectedFcfa)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E]">Acompte payé</span>
              <span className="font-medium text-[#4A3728]">
                {formatFcfa(order.depositPaidFcfa)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E]">Solde à la livraison</span>
              <span>{formatFcfa(order.balanceRemainingFcfa)}</span>
            </div>
          </div>
        </div>

        <Link
          href="/collections"
          className="inline-block text-sm text-[#4A3728] border-b border-[#4A3728] pb-0.5"
        >
          Retour aux collections
        </Link>
      </main>
      <Footer />
    </>
  );
}
