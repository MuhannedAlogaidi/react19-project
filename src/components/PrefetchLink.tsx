import { useRef } from 'react';
import { NavLink, type NavLinkProps } from 'react-router';

interface PrefetchLinkProps extends NavLinkProps {
  /** Runs once, the first time the user shows intent to open the link. */
  onIntent: () => void;
}

/** A link that starts loading its page on hover, focus or touch. */
export function PrefetchLink({ onIntent, ...props }: PrefetchLinkProps) {
  const done = useRef(false);
  const intent = () => {
    if (done.current) return;
    done.current = true;
    onIntent();
  };
  return <NavLink {...props} onPointerEnter={intent} onFocus={intent} onTouchStart={intent} />;
}
