import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { TextField } from "@/components/ui/text-field";

export function TeamSearchForm({ search }: { search: string }) {
  return (
    <form
      action="/teams"
      method="get"
      className="mb-6 flex flex-wrap items-end gap-3"
    >
      <div className="min-w-0 flex-1 basis-64">
        <TextField
          key={search}
          label="Search by team name or slug"
          id="admin-team-search"
          name="search"
          type="search"
          defaultValue={search}
          maxLength={100}
          placeholder="Search teams…"
        />
      </div>

      <Button type="submit">Search</Button>

      <LinkButton href="/teams" prefetch={false} variant="secondary">
        Clear
      </LinkButton>
    </form>
  );
}
