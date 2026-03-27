/**
 * Meta actions/actionValues JSON에서 특정 action_type의 값을 추출.
 * actions → 전환 건수, actionValues → 매출 금액.
 */
export function extractActionValue(
  actionsJson: string | null,
  actionType: string,
): number {
  if (!actionsJson) return 0;
  try {
    const actions = JSON.parse(actionsJson) as Array<{
      action_type: string;
      value: string;
    }>;
    const found = actions.find((a) => a.action_type === actionType);
    return found ? parseFloat(found.value) : 0;
  } catch {
    return 0;
  }
}

/**
 * Meta purchaseRoas JSON에서 ROAS 값을 추출.
 * omni_purchase → offsite_conversion.fb_pixel_purchase 순으로 fallback.
 */
export function extractRoas(roasJson: string | null): number {
  if (!roasJson) return 0;
  try {
    const entries = JSON.parse(roasJson) as Array<{
      action_type: string;
      value: string;
    }>;
    const found = entries.find(
      (e) =>
        e.action_type === "omni_purchase" ||
        e.action_type === "offsite_conversion.fb_pixel_purchase",
    );
    return found ? parseFloat(found.value) : 0;
  } catch {
    return 0;
  }
}
