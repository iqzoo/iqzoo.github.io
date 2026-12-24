/**
 * Austrian social insurance (SVS) and income tax on the profit of a whole calendar year: the store payouts, after the store
 * fee and the customers' VAT. The same calculation as on the owner's statistics page; change it in both places. An estimate, not tax advice.
 */
export const TAX_YEARS = {
  2026: { accident: 12.95, founder: true, steps: [13539, 21992, 36458, 70365, 104859, 1000000] },  // business started 24 Dec 2026
  2027: { accident: 155.40, founder: true, steps: [13846, 22491, 37285, 71960, 107236, 1000000] }  // SVS amounts are the 2026 ones
};
// founder: in the first two calendar years of compulsory insurance, health and provision stay at the minimum (GSVG section 25a (4)).
// Add 2028 when its amounts are known, and check then whether it is still a founder year.
const TAX_EXTRA = [0.20, 0.10, 0.10, 0.08, 0.02, 0.05]; // extra rate above each step: 20, 30, 40, 48, 50, 55%
const SVS = { limit: 6613.20, turnoverLimit: 55000, pension: 0.185, health: 0.068, provision: 0.0153, minBase: 6613.20, maxBase: 97020 };
const ALLOWANCE = { rate: 0.15, max: 4950 }; // Grundfreibetrag, given automatically

export function austrianTax(profit, year, turnover) {
  const y = TAX_YEARS[year] || TAX_YEARS[2027], p = Math.max(0, profit);
  const exempt = p <= SVS.limit && (turnover || 0) <= SVS.turnoverLimit;
  const keep = 1 - ALLOWANCE.rate, rest = Math.max(0, p - y.accident);
  // Paid contributions lower the profit, but pension and health are added back to the base. Solved directly, no loop needed.
  const fixedHealth = y.founder ? SVS.minBase * SVS.health : 0, fixedProvision = y.founder ? SVS.minBase * SVS.provision : 0;
  const addBack = SVS.pension + (y.founder ? 0 : SVS.health), openProvision = y.founder ? 0 : SVS.provision;
  const left = rest - fixedHealth - fixedProvision;
  const base = exempt ? 0 : Math.min(SVS.maxBase, Math.max(SVS.minBase,
    (keep * left + fixedHealth) / (1 + keep * (addBack + openProvision) - addBack),
    (left - ALLOWANCE.max + fixedHealth) / (1 + openProvision)));
  const svs = y.accident + (exempt ? 0 : fixedHealth + fixedProvision + base * (addBack + openProvision));
  const after = Math.max(0, p - svs);
  const taxable = after - Math.min(after * ALLOWANCE.rate, ALLOWANCE.max);
  const tax = y.steps.reduce((sum, step, i) => sum + Math.max(0, taxable - step) * TAX_EXTRA[i], 0);
  return { profit: p, exempt, base, svs, taxable, tax, net: p - svs - tax };
}
