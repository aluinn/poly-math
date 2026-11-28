import type { AnchorHTMLAttributes } from "react";
import { pathToHash } from "./navigation";

export default function Link({ href, children, ...rest }: { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={pathToHash(href)} {...rest}>
      {children}
    </a>
  );
}
