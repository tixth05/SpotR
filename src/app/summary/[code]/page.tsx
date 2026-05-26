import { SummaryScreen } from "@/components/summary/SummaryScreen";

export default async function SummaryPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <SummaryScreen code={code} />;
}
