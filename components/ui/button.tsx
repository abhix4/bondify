import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva("shrink-0 [&_svg]:pointer-events-none", {
  variants: {
    variant: {
      default: "app-button",
      destructive: "app-button is-danger",
      outline: "app-button is-secondary",
      secondary: "app-button is-secondary",
      ghost: "app-button is-quiet",
      link: "inline-flex items-center gap-2 min-h-11 text-primary underline-offset-4 hover:underline",
    },
    size: {
      default: "",
      sm: "is-small",
      lg: "is-large",
      icon: "is-icon",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
