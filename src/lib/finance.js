// Annuity with an optional final payment (balloon / "slottermijn").
// apr = yearly effective rate in % (JKP), months = term.
export function monthlyPayment({ price, down = 0, months = 60, apr = 7.9, balloon = 0 }) {
  const credit = Math.max(0, Number(price) - Number(down))
  const finalPayment = Math.min(Math.max(0, Number(balloon)), credit)
  const n = Math.max(1, Math.round(months))
  if (credit <= 0) return { monthly: 0, credit: 0, total: Number(down) || 0, interest: 0, finalPayment: 0 }

  const r = Math.pow(1 + Number(apr) / 100, 1 / 12) - 1
  const monthly =
    r === 0
      ? (credit - finalPayment) / n
      : ((credit - finalPayment / Math.pow(1 + r, n)) * r) / (1 - Math.pow(1 + r, -n))

  const paid = monthly * n + finalPayment
  return {
    monthly,
    credit,
    finalPayment,
    interest: Math.max(0, paid - credit),
    total: paid + Number(down),
  }
}
