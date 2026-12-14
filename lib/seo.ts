export const SITE_NAME = "秋月 Akizuki, Fukuoka";
export const SITE_LOCALE = "ja_JP";
export const DEFAULT_SEO_TITLE = "秋月 Akizuki, Fukuoka";
export const DEFAULT_SEO_DESCRIPTION =
  "秋月の歴史、暮らし、観光情報を紹介する公式サイト。Akizuki is a historic castle town in Asakura, Fukuoka, Japan.";
export const DEFAULT_OG_IMAGE_PATH = "/images/landing/Akizuki_4.jpg";
export const DEFAULT_ENGLISH_SEO_SUFFIX =
  "Discover Akizuki in Asakura, Fukuoka, Japan.";

export function getBaseUrl(): URL {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_URL;

  if (configuredUrl) {
    const withProtocol = configuredUrl.startsWith("http")
      ? configuredUrl
      : `https://${configuredUrl}`;

    return new URL(withProtocol);
  }

  return new URL("http://localhost:3000");
}

export function toAbsoluteUrl(path: string): string {
  return new URL(path, getBaseUrl()).toString();
}

// The default share image is served from the Sanity CDN at exactly
// 1200x630. The previous source (/images/landing/Akizuki_4.jpg) is a
// 2880x1800, 7.7 MB file that every share and search result had to load.
export const DEFAULT_OG_IMAGE_URL =
  "https://cdn.sanity.io/images/60vbi69u/production/ef7843cc770785b9654717e133e2101e11217a4d-2880x1800.jpg?w=1200&h=630&fit=crop&q=80&auto=format";

export function getDefaultOpenGraphImage() {
  return {
    url: DEFAULT_OG_IMAGE_URL,
    width: 1200,
    height: 630,
    alt: "秋月の風景 / Scenery of Akizuki, Fukuoka",
  };
}

export function withEnglishSeoSuffix(
  description: string,
  suffix: string = DEFAULT_ENGLISH_SEO_SUFFIX
): string {
  if (!description) {
    return suffix;
  }

  if (description.includes(suffix)) {
    return description;
  }

  return `${description} ${suffix}`;
}
