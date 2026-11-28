import { route } from "@/lib/errors";
import { seedDemo } from "@/lib/services/demo";

export const POST = route(async () => seedDemo());
