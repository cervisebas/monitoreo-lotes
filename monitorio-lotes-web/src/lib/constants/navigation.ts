import { faClipboardList, faMap } from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

export type NavItem = {
  href: string;
  label: string;
  icon: IconDefinition;
  fullcontent?: boolean;
  aliases?: string[];
  noShow?: boolean;
};

export const navItems: NavItem[] = [
  {
    href: '/map',
    label: 'Mapa',
    icon: faMap,
    fullcontent: true,
  },
  {
    href: '/monitoring',
    label: 'Monitoreos',
    icon: faClipboardList,
    aliases: ['/monitoring-list'],
  },
  {
    href: '/monitoring-form',
    label: 'Nuevo monitoreo',
    icon: faClipboardList,
    noShow: true,
  },
];

const backNavigationRoutes = ['/monitoring-form', '/monitoring-list'];

/** Indica si la ruta actual pertenece al elemento de navegación. */
export function isNavItemActive(item: NavItem, pathname: string): boolean {
  return [item.href, ...(item.aliases ?? [])].some(
    (href) => pathname === href || pathname.startsWith(`${href}/`),
  );
}

export function getPageInfo(pathname: string) {
  return navItems.find((item) => isNavItemActive(item, pathname));
}

export function hasBackNavigation(pathname: string): boolean {
  return backNavigationRoutes.includes(pathname);
}
