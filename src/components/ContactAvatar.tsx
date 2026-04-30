import { Contact } from "@/lib/types";

const palette = [
  "from-indigo-500 to-purple-500",
  "from-pink-500 to-rose-500",
  "from-amber-500 to-orange-500",
  "from-emerald-500 to-teal-500",
  "from-sky-500 to-blue-500",
  "from-fuchsia-500 to-pink-500",
];

function colorFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return palette[h % palette.length];
}

export function ContactAvatar({
  contact,
  size = 44,
}: {
  contact: Contact;
  size?: number;
}) {
  // ✅ SAFE access (prevents crash)
  const first = contact.first_name?.[0] || "";
  const last = contact.last_name?.[0] || "";

  const initials = `${first}${last}`.toUpperCase();

  // fallback to avoid undefined
  const seed = contact.email || contact.id || "default";
  const grad = colorFor(seed);

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${grad} font-semibold text-white shadow-md`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
      }}
      aria-hidden
    >
      {initials || "?"}
    </div>
  );
}