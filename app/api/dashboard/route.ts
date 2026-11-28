import { route } from "@/lib/errors";
import { getDashboard } from "@/lib/services/dashboard";

export const dynamic = "force-dynamic";

export const GET = route(async () => getDashboard());
