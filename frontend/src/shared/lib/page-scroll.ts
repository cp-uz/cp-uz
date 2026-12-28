export const pageScrollId = 'page-scroll';

// Routes outside the learning layout still scroll with the browser window.
export function getPageScrollElement() {
  return document.getElementById(pageScrollId);
}
