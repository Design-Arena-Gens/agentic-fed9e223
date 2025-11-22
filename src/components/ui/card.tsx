import { cn } from "@/lib/utils";

type CardProps = {
  children: React.ReactNode;
  className?: string;
};

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-xl shadow-[0_30px_80px_rgba(0,0,0,0.45)]",
        "transition-all duration-300 hover:border-accent/40 hover:shadow-[0_20px_60px_rgba(255,51,102,0.15)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, meta, accent }: { title: string; meta?: string; accent?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/5 px-6 py-4">
      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {meta ? <p className="text-sm text-white/60">{meta}</p> : null}
      </div>
      {accent}
    </div>
  );
}

export function CardContent({ children, className }: CardProps) {
  return <div className={cn("px-6 py-5", className)}>{children}</div>;
}
