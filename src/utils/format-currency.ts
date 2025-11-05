const CURRENCY_FORMATTER = new Intl.NumberFormat("pt-BR", {
    currency: "BRL",
    style: "currency",
    minimumFractionDigits: 2,
});

export function formatCurrency(value: number): string {
    return CURRENCY_FORMATTER.format(value);
}
