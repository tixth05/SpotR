import { Suspense } from "react";
import { JoinRoomFlow } from "@/components/join/JoinRoomFlow";

export default function JoinPage() {
  return (
    <Suspense>
      <JoinRoomFlow />
    </Suspense>
  );
}
