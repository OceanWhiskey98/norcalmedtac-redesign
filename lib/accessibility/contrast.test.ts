import { describe, expect, test } from "vitest";

type Rgb = readonly [number, number, number];

function composite(foreground: Rgb, opacity: number, background: Rgb): Rgb {
  return foreground.map((channel, index) =>
    Math.round(channel * opacity + background[index] * (1 - opacity)),
  ) as unknown as Rgb;
}

function luminance(color: Rgb): number {
  const channels = color.map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(left: Rgb, right: Rgb): number {
  const lighter = Math.max(luminance(left), luminance(right));
  const darker = Math.min(luminance(left), luminance(right));
  return (lighter + 0.05) / (darker + 0.05);
}

describe("small muted text contrast", () => {
  const charcoal = [24, 26, 27] as const;
  const offWhite = [244, 242, 237] as const;
  const white = [255, 255, 255] as const;
  const darkFooter = [17, 19, 20] as const;

  test("charcoal at 64 percent meets WCAG AA on light surfaces", () => {
    expect(contrast(composite(charcoal, 0.64, white), white)).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast(composite(charcoal, 0.64, offWhite), offWhite),
    ).toBeGreaterThanOrEqual(4.5);
  });

  test("off-white muted text meets WCAG AA on dark surfaces", () => {
    expect(
      contrast(composite(offWhite, 0.58, darkFooter), darkFooter),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast(composite(offWhite, 0.68, charcoal), charcoal),
    ).toBeGreaterThanOrEqual(4.5);
  });
});
