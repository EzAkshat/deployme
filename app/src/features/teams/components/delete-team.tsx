import { Button } from "@/components/ui/button";
import { NoticeCard } from "@/components/ui/notice-card";
import { confirmBeforeSubmit } from "@/lib/confirm-submit";
import type { TeamFormAction } from "../types";

interface DeleteTeamProps {
  action: TeamFormAction;
  disabled: boolean;
}

export function DeleteTeam({ action, disabled }: DeleteTeamProps) {
  return (
    <NoticeCard tone="danger" title="Delete team">
      <p>
        Permanently delete this team and remove all memberships and invitations.
        All active projects must be archived or deleted before the team can be deleted.
        This action cannot be undone.
      </p>

      <form
        action={action}
        onSubmit={confirmBeforeSubmit(
          "Are you absolutely sure you want to delete this team? All memberships and invitations will be permanently removed. This cannot be undone.",
        )}
      >
        <input type="hidden" name="operation" value="delete-team" />

        <Button type="submit" variant="destructive" disabled={disabled}>
          Delete team permanently
        </Button>
      </form>
    </NoticeCard>
  );
}
