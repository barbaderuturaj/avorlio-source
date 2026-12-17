import { cache } from "react";
import { handlers, signIn, signOut, auth as rawAuth } from "../auth";

const cachedAuth = cache(() => rawAuth());

export const auth = ((...args: unknown[]) => {
  if (args.length === 0) {
    return cachedAuth();
  }
  return (rawAuth as (...a: unknown[]) => unknown)(...args);
}) as typeof rawAuth;

export { handlers, signIn, signOut };
