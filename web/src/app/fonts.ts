import localFont from "next/font/local";

// Self-hosted fonts from the prototype (UI/assets/fonts), split by subset as before.
// Each family is loaded twice: the Latin file (with a size-adjusted
// fallback to avoid layout shift) and the Latin Extended file (only downloaded
// when a page uses those characters). globals.css lists the -ext variable first;
// its unicode-range makes the browser skip it for plain Latin text.
// Only Plus Jakarta Sans (Latin) is preloaded, as in the prototype.
// next/font needs every option written out literally (no shared constants).

export const jakarta = localFont({
  src: "../fonts/plus-jakarta-sans-latin-variable.woff2",
  weight: "400 700",
  variable: "--font-jakarta",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const jakartaExt = localFont({
  src: "../fonts/plus-jakarta-sans-latin-ext-variable.woff2",
  weight: "400 700",
  variable: "--font-jakarta-ext",
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
  preload: false,
  adjustFontFallback: false,
});

export const newsreader = localFont({
  src: "../fonts/newsreader-latin-variable.woff2",
  weight: "400 500",
  variable: "--font-newsreader",
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
  adjustFontFallback: "Times New Roman",
});

export const newsreaderExt = localFont({
  src: "../fonts/newsreader-latin-ext-variable.woff2",
  weight: "400 500",
  variable: "--font-newsreader-ext",
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
  preload: false,
  adjustFontFallback: false,
});

export const plexMono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-400.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-mono-latin-500.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono",
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
  adjustFontFallback: false,
});

export const plexMonoExt = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-ext-400.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-mono-latin-ext-500.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono-ext",
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
  preload: false,
  adjustFontFallback: false,
});

export const fontVariables = [jakarta, jakartaExt, newsreader, newsreaderExt, plexMono, plexMonoExt]
  .map((f) => f.variable)
  .join(" ");
