/** Whether `href` is the page being shown: a module on its page and everything under it. */
export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
