import { Suspense } from "react";
import { JoinRoomFlow } from "@/components/join/JoinRoomFlow";
import { Skeleton } from "@/components/ui/Skeleton";

function JoinFallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <Skeleton className="mb-4 h-10 w-full max-w-sm" />
      <Skeleton className="h-48 w-full max-w-sm" />
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={<JoinFallback />}>
      <JoinRoomFlow />
    </Suspense>
  );
}
