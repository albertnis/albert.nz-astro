// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = "Albert Nisbet";
export const SITE_DESCRIPTION =
  "The blog and adventures of a software engineer based in Christchurch, New Zealand";

export const MAPBOX_STYLE_ID_LIGHT = "albertnis/ckqu3o4rn6np917qz18x1whbz";
export const MAPBOX_STYLE_ID_DARK = "albertnis/ckqu1h7gs6e7x17q093ii0ltr";
export const MAPBOX_BBOX_PADDING = 0.01;

export const MAP_PRESET_BBOXES: Record<
  string,
  [number, number, number, number]
> = {
  nz: [165.410156, -49.715007, 181.494141, -33.051646],
};
