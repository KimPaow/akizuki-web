import { Divider } from "@/components/ui/divider";
import Text from "@/components/ui/text";
import { nestHeadings, TableOfContents } from "@/components/ui/sanity-toc";
import { PortableText } from "@/components/ui/portable-text";
import { TourismPageQueryResult } from "@/sanity/types";
import Link from "@/components/ui/link";
import Image from "next/image";

const PLATFORM_LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
  line: "LINE",
  youtube: "YouTube",
  tiktok: "TikTok",
};

type SocialLink = { platform?: string; url?: string; _key?: string };

export default async function TourismPage({
  page,
}: {
  page: TourismPageQueryResult;
}) {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore — same access pattern as the tourism listing (list.tsx)
  const imageUrl: string | undefined = page?.image?.asset?.["url"] as string;
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const imageDimensions = page?.image?.asset?.["metadata"]?.dimensions as
    | { width: number; height: number }
    | undefined;
  // `socials` is live in the deployed schema but not yet in the generated
  // types — regenerate with `sanity typegen generate` to type it properly.
  const socials = (
    page as unknown as { socials?: SocialLink[] } | null
  )?.socials?.filter((s) => s?.url);
  const hasInfo =
    page?.address ||
    page?.hours ||
    page?.pricerange ||
    page?.phone ||
    page?.email ||
    page?.website ||
    (socials && socials.length > 0) ||
    (page?.location?.lat && page?.location?.lng);

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: page?.name,
    ...(page?.introduction ? { description: page.introduction } : {}),
    ...(page?.address ? { address: page.address } : {}),
    ...(page?.phone ? { telephone: page.phone } : {}),
    ...(page?.website ? { url: page.website } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(page?.location?.lat && page?.location?.lng
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: page.location.lat,
            longitude: page.location.lng,
          },
        }
      : {}),
    ...(socials && socials.length > 0
      ? { sameAs: socials.map((s) => s.url) }
      : {}),
  };

  return (
    <div className="min-h-screen w-full max-w-[1280px] mx-auto flex flex-col gap-16 my-32 items-center">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex flex-col gap-8 max-w-[60ch] mx-4 sm:mx-0">
        {page?.name && <Text variant="h1">{page.name}</Text>}
        {page?.introduction && (
          <Text variant="lead" color="muted">
            {page.introduction}
          </Text>
        )}
        {imageUrl && (
          <Image
            src={imageUrl}
            width={imageDimensions?.width ?? 800}
            height={imageDimensions?.height ?? 600}
            alt={page?.name ?? "Untitled experience"}
            className="w-full h-auto"
          />
        )}
        {page?.headings && page.toc && (
          <>
            <Divider decorative />
            <TableOfContents elements={nestHeadings(page.headings)} />
            <Divider decorative />
          </>
        )}
        {page?.content && page?.content.length > 0 && (
          <div className="prose max-w-none">
            <PortableText value={page?.content} />
          </div>
        )}
        {hasInfo && (
          <>
            <Divider decorative />
            <div className="flex flex-col gap-2">
              {page?.website && (
                <div className="flex flex-col">
                  <Link
                    href={page.website}
                    color="primary"
                    target="_blank"
                  >
                    ウェブサイトを開く
                  </Link>
                </div>
              )}
              {page?.hours && (
                <div className="flex flex-col">
                  <Text variant="p" color="foreground">
                    営業時間:
                  </Text>
                  <Text variant="p" color="muted" className="!mt-0">
                    {page.hours}
                  </Text>
                </div>
              )}
              {page?.address && (
                <div className="flex flex-col">
                  <Text variant="p" color="foreground">
                    住所:
                  </Text>
                  <Text variant="p" color="muted" className="!mt-0">
                    {page.address}
                  </Text>
                </div>
              )}
              {page?.location?.lat && page?.location?.lng && (
                <div className="flex flex-col">
                  <Link
                    href={`https://www.google.com/maps/search/?api=1&query=${page.location.lat},${page.location.lng}`}
                    color="primary"
                    target="_blank"
                  >
                    地図を開く
                  </Link>
                </div>
              )}
              {page?.pricerange && (
                <div className="flex flex-col">
                  <Text variant="p" color="foreground">
                    値幅:
                  </Text>
                  <Text variant="p" color="muted" className="!mt-0">
                    {page.pricerange}
                  </Text>
                </div>
              )}
              {page?.phone && (
                <div className="flex flex-col">
                  <Text variant="p" color="foreground">
                    携帯電話:
                  </Text>
                  <Text variant="p" color="muted" className="!mt-0">
                    {page.phone}
                  </Text>
                </div>
              )}
              {page?.email && (
                <div className="flex flex-col">
                  <Text variant="p" color="foreground">
                    メールアドレス:
                  </Text>
                  <Text variant="p" color="muted" className="!mt-0">
                    {page.email}
                  </Text>
                </div>
              )}
              {socials &&
                socials.map((social) => (
                  <div className="flex flex-col" key={social._key ?? social.url}>
                    <Link
                      href={social.url as string}
                      color="primary"
                      target="_blank"
                    >
                      {social.platform
                        ? (PLATFORM_LABELS[social.platform] ?? social.platform)
                        : "SNS"}
                    </Link>
                  </div>
                ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
