import { faListCheck, faMap } from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

export type NavItem = {
  href: string;
  label: string;
  icon: IconDefinition;
  fullcontent?: boolean;
};

export const navItems: NavItem[] = [
  {
    href: '/map',
    label: 'Mapa',
    icon: faMap,
    fullcontent: true,
  },
  {
    href: '/test2',
    label: 'Test 2',
    icon: faListCheck,
  },
];

export function getPageInfo(pathname: string) {
  return navItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
}
