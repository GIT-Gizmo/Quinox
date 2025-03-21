import { cn } from "@/lib/utils"
import { LucideLoader2 } from "lucide-react"
import { LucideProps } from "lucide-react"

interface LoaderProps extends Omit<LucideProps, "ref"> { }

export function Loader({ className, ...props }: LoaderProps) {
  return <LucideLoader2 className={cn("h-4 w-4 animate-spin", className)} {...props} />
}
