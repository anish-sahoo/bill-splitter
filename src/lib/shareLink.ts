import type { ThemeName } from "@core/theme";
import type { Bill } from "@core/types";
import { encodeBillFragment } from "@core/shareLink";

export * from "@core/shareLink";

export async function shareUrl(bill: Bill, theme: ThemeName): Promise<string> {
  return `${window.location.origin}/view?theme=${theme}${await encodeBillFragment(bill)}`;
}
