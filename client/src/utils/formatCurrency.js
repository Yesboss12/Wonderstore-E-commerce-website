export const formatCurrency = value => `$${Number(value || 0).toLocaleString()}`;

export default formatCurrency;
