import { faListCheck, faMap } from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

export type NavItem = {
  href: string;
  label: string;
  icon: IconDefinition;
};

export const navItems: NavItem[] = [
  {
    href: '/map',
    label: 'Mapa',
    icon: faMap,
  },
  {
    href: '/test2',
    label: 'Test 2',
    icon: faListCheck,
  },
];

export function getPageTitle(pathname: string): string {
  const activeItem = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return activeItem?.label ?? 'Panel';
}
