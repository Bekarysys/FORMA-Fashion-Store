const tengeFormatter = new Intl.NumberFormat('ru-KZ', { maximumFractionDigits: 0 })

export const formatMoney = (amount: number) => `${tengeFormatter.format(amount)} ₸`
