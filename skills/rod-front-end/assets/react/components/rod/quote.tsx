import type { ReactNode } from 'react';

type Props = {
  name: string;
  role?: string;
  /** A 48x48 <Image> or <img> with alt="" (the name is next to it). */
  photo?: ReactNode;
  children: ReactNode;
};

/** Social proof. Only for something a real person said and agreed to publish. */
export function Quote({ name, role, photo, children }: Props) {
  return (
    <figure>
      <blockquote className="rod-lead mb-4">{children}</blockquote>
      <figcaption className="flex items-center gap-4">
        {photo && <span className="size-12 shrink-0 overflow-hidden rounded-full">{photo}</span>}
        <span>
          <span className="block font-bold">{name}</span>
          {role && <span className="text-sm text-rod-muted">{role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
