import { useState } from 'react';

export interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  className?: string;
  fallbackClassName?: string;
}

export function UserAvatar({
  src,
  name,
  email,
  className = 'h-8 w-8 rounded-full',
  fallbackClassName = 'bg-[var(--color-primary-light)] text-[var(--color-primary)] text-[14px] font-semibold',
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const initials = (name || email || 'U').trim().slice(0, 1).toUpperCase();
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage && src) {
    return (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        decoding="async"
        onError={() => setFailedSrc(src)}
        className={`object-cover shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${className} ${fallbackClassName}`}
    >
      {initials}
    </span>
  );
}
