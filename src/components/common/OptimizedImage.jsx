"use client";

import React from "react";
import Image from "next/image";

function shouldBypassOptimization(src) {
  if (typeof src !== "string") return false;
  const trimmed = src.trim().toLowerCase();
  return (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.endsWith(".svg") ||
    trimmed.includes(".svg?")
  );
}

function computeAutoDimensionStyle(className = "", fill = false, style = {}) {
  if (fill) return style;

  const hasExplicitWidth = /(?:^|\s)(?:[a-z-]+:)*w-(?!auto\b)\S+/.test(className);
  const hasExplicitHeight = /(?:^|\s)(?:[a-z-]+:)*h-(?!auto\b)\S+/.test(className);

  const nextStyle = { ...style };

  if (!hasExplicitWidth && nextStyle.width === undefined) {
    nextStyle.width = "auto";
  }

  if (!hasExplicitHeight && nextStyle.height === undefined) {
    nextStyle.height = "auto";
  }

  return nextStyle;
}

export default function OptimizedImage({
  src,
  alt = "",
  width,
  height,
  fill = false,
  sizes,
  className = "",
  style,
  priority = false,
  loading,
  unoptimized,
  onError,
  decoding,
  ...rest
}) {
  if (!src) return null;

  const bypass = unoptimized ?? shouldBypassOptimization(src);
  const computedStyle = computeAutoDimensionStyle(className, fill, style);

  const handleError = onError
    ? (event) => {
        if (event?.currentTarget) {
          event.currentTarget.srcset = "";
        }
        onError(event);
      }
    : undefined;

  const resolvedLoading = priority ? undefined : loading;

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes || "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 1200px"}
        className={className}
        style={computedStyle}
        priority={priority}
        loading={resolvedLoading}
        unoptimized={bypass}
        onError={handleError}
        {...rest}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width || 1200}
      height={height || 800}
      sizes={sizes || "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 1200px"}
      className={className}
      style={computedStyle}
      priority={priority}
      loading={resolvedLoading}
      unoptimized={bypass}
      onError={handleError}
      {...rest}
    />
  );
}
