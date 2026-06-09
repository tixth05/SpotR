import { CreateRoomFlow } from "@/components/create/CreateRoomFlow";
import { GuestUpgradeGuard } from "@/components/auth/GuestUpgradeGuard";

export default function CreatePage() {
  return (
    <GuestUpgradeGuard featureName="Create Match">
      <CreateRoomFlow />
    </GuestUpgradeGuard>
  );
}
