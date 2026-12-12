import { Avatar } from "@ashlar-ui/ui/components/avatar";

const PHOTO = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#9aa7b8"/><stop offset="1" stop-color="#3c4452"/></linearGradient></defs><rect width="40" height="40" fill="url(#g)"/><circle cx="20" cy="16" r="7" fill="#e7ebf0"/><path d="M6 40c2-9 8-13 14-13s12 4 14 13z" fill="#e7ebf0"/></svg>');

export default function AvatarPhoto() {
  return (
    <div class="flex items-center gap-3">
      <Avatar name="Mara Lindqvist" src={PHOTO} size="lg" />
      <Avatar name="Theo Okafor" src="/does-not-exist.png" size="lg" />
      <Avatar name="Ines Duarte" src={PHOTO} size="lg" shape="rounded" status="busy" />
    </div>
  );
}
