import { PHOTOS } from "./images";

/** The three postcards of /composer: an idea (message key) and its own photo, used nowhere else on the site. */
export const POSTCARDS = [
  { key: "example1", photo: PHOTOS.postcardGhilane },
  { key: "example2", photo: PHOTOS.postcardSbeitla },
  { key: "example3", photo: PHOTOS.postcardHammamet },
] as const;

export const POSTCARD_PHOTOS = POSTCARDS.map((p) => p.photo);

/** Banner of the customer area (/compte): reserved to that page. */
export const ACCOUNT_BANNER = PHOTOS.accountBanner;

/** Header of the floating composer panel (components/ai/ComposerLauncher.tsx): reserved to it. */
export const LAUNCHER_PHOTO = PHOTOS.launcherAlley;

/** The three round photos of the suggestions in the floating panel (desert, hills of Kroumirie, sea): reserved to it. */
export const SUGGESTION_PHOTOS = [PHOTOS.douzDunes, PHOTOS.ainDrahamTown, PHOTOS.mahdiaBeach] as const;
