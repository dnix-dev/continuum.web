"use client";

import { useState, type ComponentProps } from "react";
import { Field } from "@/components/ui/Field";
import { EyeIcon, EyeOffIcon } from "@/components/ui/icons";

export function PasswordInput(
  props: Omit<ComponentProps<typeof Field>, "type" | "trailing">,
) {
  const [visible, setVisible] = useState(false);

  return (
    <Field
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((value) => !value)}
          aria-pressed={visible}
          className="mr-1.5 inline-flex h-7 items-center gap-1.5 self-center rounded-[9px] px-2.5 text-caption font-semibold text-secondary outline-none hover:bg-hover hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-[15px]"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
          {visible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}
