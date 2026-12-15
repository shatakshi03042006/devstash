import { ChangePasswordForm } from "@/components/settings/ChangePasswordForm";
import { DeleteAccountDialog } from "@/components/settings/DeleteAccountDialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getProfileUser } from "@/lib/db/profile";

export async function AccountActions() {
  const { hasPassword } = await getProfileUser();

  return (
    <>
      {hasPassword && (
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Change password</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Delete account</h2>
          </CardTitle>
          <CardDescription>
            Permanently remove your account and everything saved in it.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col">
          <DeleteAccountDialog />
        </CardContent>
      </Card>
    </>
  );
}
