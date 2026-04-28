import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WalletHeader } from "@/components/wallet/wallet-header";
import { TokensTable } from "@/components/wallet/tokens-table";
import { ProtocolsList } from "@/components/wallet/protocols-list";
import { NetWorthCard } from "@/components/wallet/networth-card";
import { HistoryTable } from "@/components/wallet/history-table";
import { Empty } from "@/components/ui/empty";
import { getWalletDetail } from "@/lib/surf";

export const revalidate = 60;

type Params = { address: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { address } = await params;
  return {
    title: `Wallet ${address}`,
    description: `Cross-chain portfolio, DeFi positions, net worth, and recent activity for ${address}.`,
  };
}

export default async function WalletPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { address } = await params;
  const decoded = decodeURIComponent(address).trim();
  if (!decoded) notFound();

  const detailRes = await getWalletDetail(decoded);
  const detail = detailRes.ok ? detailRes.data : null;
  // Use the resolved hex address (from the EVM balance response) for endpoints
  // that don't accept ENS, falling back to the original input.
  const resolved = detail?.evm_balance?.address ?? decoded;

  return (
    <div className="space-y-6">
      <WalletHeader query={decoded} detail={detail} />
      {!detail ? (
        <Empty
          title="Wallet not found"
          description={
            !detailRes.ok
              ? detailRes.error
              : "Try a 0x address or an ENS name like vitalik.eth."
          }
        />
      ) : (
        <>
          <NetWorthCard address={resolved} />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <TokensTable tokens={detail.evm_tokens} />
            <ProtocolsList address={resolved} />
          </div>
          <HistoryTable address={resolved} />
        </>
      )}
    </div>
  );
}
