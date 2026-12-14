import type { ReactNode } from 'react';

type Props = {
  title: string;
  /** Next.js: <Image src={photo} alt="" fill sizes="100vw" priority />. Elsewhere: a plain <img>. */
  image: ReactNode;
  lead?: string;
  /** text has no protection: only for a calm, dark photo. */
  treatment?: 'overlay' | 'brand' | 'box' | 'blur' | 'fade' | 'text';
  /** Use h2 for every hero after the first one on a page. */
  heading?: 'h1' | 'h2';
  /** The buttons. */
  children?: ReactNode;
};

/** Text on an image, kept readable by the treatment. */
export function Hero({ title, image, lead, treatment = 'overlay', heading: Heading = 'h1', children }: Props) {
  return (
    <section className={`rod-hero rod-hero-${treatment}`}>
      {image}
      <div className="rod-container rod-hero-content">
        <div className="rod-hero-copy">
          <Heading className="rod-display mb-6">{title}</Heading>
          {lead && <p className="rod-lead mb-6">{lead}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
