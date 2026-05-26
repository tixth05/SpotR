import { MatchScreen } from "@/components/match/MatchScreen";

export default async function MatchPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <MatchScreen code={code} />;
}
