import { cn } from "@/lib/utils"

interface Props {
  active?: boolean
  onClick: () => void
  children: React.ReactNode
}

export function Toggle({ active, onClick, children }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex size-8 items-center justify-center rounded transition-colors hover:bg-accent",
        active && "bg-primary text-primary-foreground hover:bg-primary"
      )}
    >
      {children}
    </button>
  )
}
