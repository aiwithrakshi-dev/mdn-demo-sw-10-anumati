// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "../../../server/routers";

export const trpc = createTRPCReact<AppRouter>();
