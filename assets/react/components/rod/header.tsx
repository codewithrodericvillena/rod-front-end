'use client';

import { Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';

type Props = {
  /** The logo or name, as a link to the home page. */
  brand: ReactNode;
  /** The links, each with className="rod-nav-link", then the main button. */
  children: ReactNode;
};

/** Sticky header. On small screens the links are behind a Menu button. */
export function Header({ brand, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-rod-line bg-rod-page">
      <nav aria-label="Main" className="rod-container flex flex-wrap items-center justify-between gap-x-6 py-2.5">
        <div className="flex min-h-11 items-center text-xl font-bold">{brand}</div>
        <button
          type="button"
          className="rod-btn-outline size-11 p-0 lg:hidden"
          aria-controls="rod-menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span className="sr-only">Menu</span>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        {/* Choosing a link closes the menu. */}
        <div
          id="rod-menu"
          className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-x-6 gap-y-1 py-3 lg:flex lg:w-auto lg:flex-row lg:items-center lg:py-0`}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      </nav>
    </header>
  );
}
