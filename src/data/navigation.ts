export interface NavItem { label: string; id: string; }

/** In-page sections shown in the main navigation (ids match section elements on the home page) */
export const navItems: NavItem[] = [
  { label: 'Home', id: 'top' },
  { label: 'Services', id: 'services' },
  { label: 'About', id: 'about' },
  { label: 'Gallery', id: 'gallery' },
  { label: 'Shop', id: 'shop' },
  { label: 'Contact', id: 'contact' },
];

/** Link to a home-page section; works from any route (see RootLayout's link handler) */
export const sectionHref = (id: string) => `/#${id}`;
