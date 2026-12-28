import { adminRoute, InputError, link, required, uuid } from "@/lib/adminApi";
import { searchMedia } from "@/lib/content";
import { sql, sqlOne } from "@/lib/db";
import { clean, isoDate } from "@/lib/guard";
import { youtubeId } from "@/lib/links";
import { MEDIA_KINDS } from "@/lib/mediaKinds";

function parse(body: Record<string, unknown>) {
  const kind = clean(body.kind, 40);
  if (!MEDIA_KINDS[kind]) throw new InputError("Choose a category.");
  const yt = youtubeId(clean(body.youtube_id, 500));
  if (yt === null) throw new InputError("Enter a valid YouTube link or video ID.");
  const audio = link(body.audio_url, "Audio link");
  const external = link(body.external_url, "Original link") || (yt ? `https://www.youtube.com/watch?v=${yt}` : audio);
  const thumb = link(body.thumbnail_url, "Thumbnail") || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : "");
  return [
    required(body.title, "Title"),
    kind,
    clean(body.speaker, 120),
    clean(body.series, 120),
    isoDate(body.published_on),
    yt,
    audio,
    external,
    thumb,
    clean(body.description, 4000),
    body.published !== false,
  ];
}

export const GET = adminRoute("content", async ({ params }) =>
  searchMedia(
    { q: params.get("q") ?? "", kind: params.get("kind") ?? "", page: Number(params.get("page") ?? 1) },
    { publishedOnly: false, pageSize: 20 },
  ),
);

export const POST = adminRoute("content", async ({ body }) => ({
  media: await sqlOne(
    `insert into media_items (title, kind, speaker, series, published_on, youtube_id, audio_url, external_url, thumbnail_url, description, published)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
    parse(body),
  ),
}));

export const PUT = adminRoute("content", async ({ body }) => {
  await sql(
    `update media_items set title=$2, kind=$3, speaker=$4, series=$5, published_on=$6, youtube_id=$7, audio_url=$8,
      external_url=$9, thumbnail_url=$10, description=$11, published=$12 where id=$1`,
    [uuid(body.id), ...parse(body)],
  );
});

export const DELETE = adminRoute("content", async ({ params }) => {
  await sql("delete from media_items where id = $1", [uuid(params.get("id"))]);
});
