import type { ReactNode } from 'react';

type Props = {
  id?: string;
  title?: string;
  lead?: string;
  /** Grey background. Alternate it to separate neighbours. */
  soft?: boolean;
  className?: string;
  children?: ReactNode;
};

/** A page section with the whitespace built in. */
export function Section({ id, title, lead, soft = false, className = '', children }: Props) {
  return (
    <section id={id} className={`py-rod-gap ${soft ? 'bg-rod-soft' : ''} ${className}`}>
      <div className="rod-container">
        {title && (
          <div className="mb-8 md:mb-14">
            <h2 className="rod-title">{title}</h2>
            {lead && <p className="rod-lead mt-3">{lead}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
