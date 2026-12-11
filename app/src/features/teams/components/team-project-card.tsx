import Link from "next/link";
import { ExternalLinkIcon } from "@/components/icons";
import { projectHost, projectUrl } from "@/lib/domain";
import type { TeamProject } from "../types";

export function TeamProjectCard({ project }: { project: TeamProject }) {
  const isLive = Boolean(project.subdomain && project.liveDeployment);

  return (
    <article className="flex flex-col justify-between space-y-4 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold [overflow-wrap:anywhere]">{project.name}</h3>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 text-xs font-medium ${
              isLive ? "text-success" : "text-muted-foreground"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                isLive ? "bg-success" : "bg-subtle-foreground"
              }`}
            />
            {isLive ? "Live" : project.latestDeployment?.status ?? "Not deployed"}
          </span>
        </div>
        <p className="mt-1 font-mono text-xs break-all text-muted-foreground">{project.slug}</p>

        {project.subdomain ? (
          <a
            href={projectUrl(project.subdomain)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-secondary/60 px-2.5 py-1 text-xs font-mono text-foreground/90 hover:border-border-strong hover:text-foreground"
          >
            <span className="truncate">{projectHost(project.subdomain)}</span>
            <ExternalLinkIcon className="size-3 shrink-0 text-muted-foreground" />
          </a>
        ) : null}
      </div>

      <div className="border-t border-border pt-3">
        <Link
          href={`/projects/${encodeURIComponent(project.id)}`}
          prefetch={false}
          className="inline-block text-xs font-medium text-foreground hover:underline"
        >
          View project →
        </Link>
      </div>
    </article>
  );
}