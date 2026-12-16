import { NewItemButton } from "@/components/items/NewItemButton";
import { getUserId } from "@/lib/db/current-user";
import { isProUser } from "@/lib/db/subscriptions";

// Looks up Pro status on the server so the New Item dialog knows whether to offer AI tag suggestions.
export async function NewItemControl() {
  const canUseAi = await isProUser(await getUserId());
  return <NewItemButton canUseAi={canUseAi} />;
}
