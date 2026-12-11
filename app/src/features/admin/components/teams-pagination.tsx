import { LinkButton } from "@/components/ui/link-button";
import { teamsUrl } from "../query";

interface TeamsPaginationProps {
  search: string;
  isFirstPage: boolean;
  nextCursor: string | null;
}

export function TeamsPagination({
  search,
  isFirstPage,
  nextCursor,
}: TeamsPaginationProps) {
  return (
    <nav
      aria-label="Team directory pagination"
      className="mt-6 flex flex-wrap items-center justify-between gap-3"
    >
      {isFirstPage ? (
        <span className="text-sm text-muted-foreground">First page</span>
      ) : (
        <LinkButton
          href={teamsUrl(search)}
          prefetch={false}
          variant="secondary"
        >
          First page
        </LinkButton>
      )}

      {nextCursor !== null ? (
        <LinkButton
          href={teamsUrl(search, nextCursor)}
          prefetch={false}
          variant="secondary"
        >
          Next page →
        </LinkButton>
      ) : (
        <span className="text-sm text-muted-foreground">End of results</span>
      )}
    </nav>
  );
}
