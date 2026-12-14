import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Cartoon buttons: chunky outline + hard shadow; they lift on hover and squash when pressed.
const sticker =
  "border-[2.5px] border-outline shadow-pop-sm hover:-translate-x-px hover:-translate-y-px hover:shadow-pop active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-display text-[15px] font-semibold tracking-wide transition-[transform,box-shadow,background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sun focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: cn("bg-primary text-primary-foreground", sticker),
        coral: cn("bg-coral text-coral-foreground", sticker),
        sun: cn("bg-sun text-sun-foreground", sticker),
        leaf: cn("bg-leaf text-leaf-foreground", sticker),
        grape: cn("bg-grape text-grape-foreground", sticker),
        ink: cn("bg-foreground text-background", sticker),
        destructive: cn("bg-destructive text-destructive-foreground", sticker),
        outline: cn("bg-card text-foreground hover:bg-accent", sticker),
        secondary: cn("bg-secondary text-secondary-foreground", sticker),
        ghost: "rounded-xl hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3.5 text-sm",
        lg: "h-14 px-8 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />;
  }
);
Button.displayName = "Button";

export { buttonVariants };
