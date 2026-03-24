interface Props {
  username: string;
  avatarUrl?: string | null;
  size?: number;
  className?: string;
}

const COLORS = [
  "bg-red-600",
  "bg-orange-500",
  "bg-yellow-500",
  "bg-green-600",
  "bg-teal-600",
  "bg-blue-600",
  "bg-indigo-600",
  "bg-purple-600",
  "bg-pink-600",
];

function colorFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

export default function Avatar({ username, avatarUrl, size = 36, className }: Props) {
  const initials = (username ?? "?")
    .split(/[\s_-]/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const style = { width: size, height: size, fontSize: size * 0.38 };

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={username}
        style={style}
        className={`rounded-full object-cover flex-shrink-0 ${className ?? ""}`}
      />
    );
  }

  return (
    <span
      style={style}
      className={`inline-flex items-center justify-center rounded-full font-semibold text-white select-none flex-shrink-0 ${colorFor(username)} ${className ?? ""}`}
    >
      {initials || "?"}
    </span>
  );
}
