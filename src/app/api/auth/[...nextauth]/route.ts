// Auth.js needs a catch-all API route to handle sign-in, sign-out, callbacks,
// CSRF, etc. We just re-export the GET/POST handlers created in src/auth.ts.
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
