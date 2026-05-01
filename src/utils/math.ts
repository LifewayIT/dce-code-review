/**
 * Calculates a percentage with optional decimal precision.
 *
 * @param value - The current value
 * @param total - The total/max value
 * @param decimals - Number of decimal places (default: 0)
 * @returns The percentage (0-100), or 0 if total is 0
 */
export const calculatePercentage = (
  value: number,
  total: number,
  decimals = 0
): number => {
  if (total === 0) return 0;
  const percentage = (value / total) * 100;
  const multiplier = Math.pow(10, decimals);
  return Math.round(percentage * multiplier) / multiplier;
};
