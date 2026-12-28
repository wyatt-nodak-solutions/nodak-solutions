"use client";

import { usePathname } from "next/navigation";
import type { ComponentPropsWithoutRef } from "react";

// Native same-document fragments preserve referral parameters, preselected
// services and unsent form fields. On interior pages they lead back home.
type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & { section: string };

export default function SectionLink({ section, ...props }: Props) {
  const prefix = usePathname() === "/" ? "" : "/";
  return <a {...props} href={prefix + "#" + section} />;
}
