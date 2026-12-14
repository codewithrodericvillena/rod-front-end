import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Props = {
  /** A Lucide icon, not rendered: icon={Map}. */
  icon: LucideIcon;
  title: string;
  /** Adds the number when the features are steps. */
  step?: number;
  children: ReactNode;
};

/** One feature or step. Put it inside a grid. */
export function Feature({ icon: Icon, title, step, children }: Props) {
  return (
    <div>
      <Icon className="mb-4 size-9 text-rod-strong" strokeWidth={1.5} aria-hidden="true" />
      <h3 className="mb-2 text-2xl font-bold">
        {step && `${step}. `}
        {title}
      </h3>
      <p>{children}</p>
    </div>
  );
}
