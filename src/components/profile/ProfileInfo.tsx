import { UserAvatar } from "@/components/auth/UserAvatar";
import { Card, CardContent } from "@/components/ui/card";
import { getProfileUser } from "@/lib/db/profile";

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export async function ProfileInfo() {
  const user = await getProfileUser();
  const displayName = user.name || user.email;

  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <UserAvatar name={displayName} image={user.image} size="lg" />
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">{displayName}</h2>
          <p className="truncate text-muted-foreground">{user.email}</p>
          <p className="text-xs text-muted-foreground">
            Joined {DATE_FORMAT.format(user.createdAt)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
