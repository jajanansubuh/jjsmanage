import { cn } from "@/lib/utils";

interface CreatorCreditProps {
  className?: string;
  linkClassName?: string;
  showVersion?: boolean;
}

/** Displays the application creator attribution link. */
export function CreatorCredit({
  className,
  linkClassName,
  showVersion = false,
}: CreatorCreditProps) {
  return (
    <span className={cn("text-muted-foreground font-medium", className)}>
      {showVersion && <>JjsManage v3.0.1.0 &middot; </>}
      Dibuat oleh{" "}
      <a
        href="https://www.nadhivadam.my.id/"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors duration-200 font-semibold underline decoration-emerald-500/25 hover:decoration-emerald-400/70 underline-offset-2",
          linkClassName
        )}
      >
        Nadhiv Adam
      </a>
    </span>
  );
}
