"use client";

import { useState, type ComponentProps } from "react";
import { Field } from "@/components/ui/Field";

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
          className="min-w-16 rounded-md text-caption font-medium text-secondary hover:text-primary"
        >
          {visible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}
