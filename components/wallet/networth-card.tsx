import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty } from "@/components/ui/empty";
import { SurfAreaChart } from "@/components/charts/area-chart";
import { getWalletNetWorth } from "@/lib/surf";
import { isEvmAddress } from "@/lib/utils";

export function NetWorthCard({ address }: { address: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Net worth</CardTitle>
      </CardHeader>
      <CardContent className="p-2 sm:p-4">
        <Suspense fallback={<Skeleton className="h-[240px] w-full rounded" />}>
          <Inner address={address} />
        </Suspense>
      </CardContent>
    </Card>
  );
}

async function Inner({ address }: { address: string }) {
  if (!isEvmAddress(address)) {
    return (
      <Empty
        title="Net worth requires resolved 0x address"
        description="ENS auto-resolves on the wallet detail panel above; net-worth history requires the resolved hex address."
      />
    );
  }
  const res = await getWalletNetWorth(address);
  if (!res.ok || res.data.length === 0) {
    return <Empty title="No net-worth history" description={!res.ok ? res.error : undefined} />;
  }
  const data = res.data
    .map((p) => ({ ts: p.timestamp, value: p.usd_value }))
    .sort((a, b) => a.ts - b.ts);
  return <SurfAreaChart data={data} formatY="usd" height={240} />;
}
