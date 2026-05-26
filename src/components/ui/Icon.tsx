"use client";

import { LucideIcon, LucideProps } from "lucide-react";

export function Icon({ Icon, ...props }: { Icon: LucideIcon } & LucideProps) {
  return <Icon size={20} className="inline-block align-middle" {...props} />;
}
