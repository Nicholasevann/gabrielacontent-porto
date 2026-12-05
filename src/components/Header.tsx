'use client';
import { useRef, useState } from 'react';
import { Flower, Icon } from './Marks';

const sections = ['Services', 'Portfolio', 'Clients', 'About'] as const;
export function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header className="mast">
      <div className="shell mast-inner">
        <a
          className="wordmark"
          href="#top"
          aria-label={name + ' home'}
          onClick={() => setOpen(false)}
        >
          <Flower />
          {name}
        </a>
        <button
          ref={toggle}
          type="button"
          className="menu-button"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-controls="site-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} size={24} />
        </button>
        <nav
          id="site-nav"
          aria-label="Main navigation"
          className={open ? 'nav open' : 'nav'}
          onClick={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              toggle.current?.focus();
            }
          }}
        >
          {sections.map((label) => (
            <a key={label} href={'#' + label.toLowerCase()}>
              {label}
            </a>
          ))}
          <a className="nav-contact" href="#contact">
            Get in touch <Icon name="mail" size={16} />
          </a>
        </nav>
      </div>
    </header>
  );
}
