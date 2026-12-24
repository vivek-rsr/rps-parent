import type { ReactNode } from "react";
import { Text, type TextProps } from "react-native";

type Variant = "h1" | "h2" | "h3" | "body" | "bodyBold" | "caption" | "label";
type Tone = "default" | "muted" | "primary" | "danger" | "success" | "inverse" | "warning";

const variantStyles: Record<Variant, string> = {
  h1: "text-3xl font-bold",
  h2: "text-2xl font-bold",
  h3: "text-lg font-semibold",
  body: "text-base",
  bodyBold: "text-base font-semibold",
  caption: "text-sm",
  label: "text-xs font-semibold uppercase tracking-wide",
};

const toneStyles: Record<Tone, string> = {
  default: "text-ink",
  muted: "text-muted",
  primary: "text-primary-dark",
  danger: "text-danger",
  success: "text-success",
  inverse: "text-white",
  warning: "text-warning-dark",
};

type Props = TextProps & {
  variant?: Variant;
  tone?: Tone;
  className?: string;
  children?: ReactNode;
};

export default function AppText({
  variant = "body",
  tone = "default",
  className = "",
  ...rest
}: Props) {
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      className={`${variantStyles[variant]} ${toneStyles[tone]} ${className}`}
      {...rest}
    />
  );
}