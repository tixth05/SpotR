import { SummaryScreen } from "@/components/summary/SummaryScreen";

async function SummaryPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <SummaryScreen code={code} />;
}

export default SummaryPage;
