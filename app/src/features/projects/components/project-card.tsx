import Link from "next/link";
import { ExternalLinkIcon } from "@/components/icons";
import { projectHost, projectUrl } from "@/lib/domain";
import type { Project } from "../types";

function getDeploymentIndicator(project: Project) {
  if (project.liveDeployment && project.subdomain) {
    return {
      label: "Live",
      dotClass: "bg-success",
      textClass: "text-success",
    };
  }

  const latestStatus = project.latestDeployment?.status;
  if (latestStatus === "BUILDING" || latestStatus === "QUEUED" || latestStatus === "PENDING") {
    return {
      label: latestStatus === "BUILDING" ? "Building" : "Queued",
      dotClass: "bg-info animate-pulse",
      textClass: "text-info",
    };
  }

  if (latestStatus === "FAILED") {
    return {
      label: "Failed",
      dotClass: "bg-destructive",
      textClass: "text-destructive",
    };
  }

  return {
    label: "Not deployed",
    dotClass: "bg-subtle-foreground",
    textClass: "text-muted-foreground",
  };
}

export function ProjectCard({
  project,
  selected,
}: {
  project: Project;
  selected: boolean;
}) {
  const projectHref = `/projects/${encodeURIComponent(project.id)}`;
  const historyHref = selected
    ? "/dashboard"
    : `/dashboard?history=${encodeURIComponent(project.id)}#deployment-history`;
  const statusInfo = getDeploymentIndicator(project);

  return (
    <article
      className={`flex min-w-0 flex-col rounded-xl border bg-surface p-5 transition-all ${
        selected
          ? "border-foreground ring-1 ring-foreground"
          : "border-border hover:border-border-strong"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-surface-secondary font-mono text-sm font-semibold text-foreground"
          >
            {project.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold truncate text-foreground hover:underline">
              <Link href={projectHref} prefetch={false}>
                {project.name}
              </Link>
            </h3>
            <p className="font-mono text-xs text-subtle-foreground truncate">
              {project.slug}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 text-xs font-medium ${statusInfo.textClass}`}
        >
          <span className={`size-1.5 rounded-full ${statusInfo.dotClass}`} />
          {statusInfo.label}
        </span>
      </div>

      <div className="mt-4 flex-1">
        {project.subdomain ? (
          <a
            href={projectUrl(project.subdomain)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-secondary/60 px-2.5 py-1 text-xs text-foreground/90 hover:text-foreground hover:border-border-strong transition-colors font-mono max-w-full"
          >
            <span className="truncate">{projectHost(project.subdomain)}</span>
            <ExternalLinkIcon className="size-3 shrink-0 text-muted-foreground" />
          </a>
        ) : (
          <p className="text-xs text-muted-foreground">
            No subdomain assigned
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3.5 text-xs font-medium">
        <Link
          href={projectHref}
          prefetch={false}
          className="text-foreground hover:underline"
        >
          Activity →
        </Link>
        <div className="flex items-center gap-3 text-muted-foreground">
          <Link
            href={`${projectHref}/settings`}
            prefetch={false}
            className="hover:text-foreground"
          >
            Settings
          </Link>
          <span className="text-border">·</span>
          <Link
            href={historyHref}
            prefetch={false}
            aria-current={selected ? "true" : undefined}
            className="hover:text-foreground"
          >
            {selected ? "Hide history" : "History"}
          </Link>
        </div>
      </div>
    </article>
  );
}
