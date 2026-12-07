import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type BaseProps = {
  children: ReactNode;
  variant?: "holo" | "matte";
  className?: string;
};

type ButtonVariantProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
    href?: undefined;
  };

type AnchorVariantProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
    href: string;
    external?: boolean;
  };

export type HoloButtonProps = ButtonVariantProps | AnchorVariantProps;

function isAnchorProps(props: HoloButtonProps): props is AnchorVariantProps {
  return typeof props.href === "string";
}

export function HoloButton(props: HoloButtonProps) {
  const variant = props.variant ?? "holo";
  const variantClass = variant === "holo" ? "btn-holo" : "btn-matte";
  const classes = `${variantClass} text-sm font-medium select-none cursor-pointer ${
    props.className ?? ""
  }`.trim();

  if (isAnchorProps(props)) {
    const {
      href,
      external,
      children,
      variant: omittedVariant,
      className: omittedClassName,
      ...anchorRest
    } = props;
    void omittedVariant;
    void omittedClassName;

    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          {...anchorRest}
        >
          {children}
        </a>
      );
    }

    return (
      <Link href={href} className={classes} {...anchorRest}>
        {children}
      </Link>
    );
  }

  const {
    children,
    type = "button",
    variant: omittedVariant,
    className: omittedClassName,
    ...buttonRest
  } = props;
  void omittedVariant;
  void omittedClassName;

  return (
    <button type={type} className={classes} {...buttonRest}>
      {children}
    </button>
  );
}
