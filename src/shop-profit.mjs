export const DEFAULTS = Object.freeze({
  units: 10,
  listPrice: 25,
  unitCost: 8,
  discountRate: 0,
  feeRate: 0.1,
  fixedFee: 2,
  shipping: 5,
  refunds: 0,
  adSpend: 20,
});

export class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

const cents = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;

export function calculateProfit(input) {
  const fields = ['units','listPrice','unitCost','discountRate','feeRate','fixedFee','shipping','refunds','adSpend'];
  for (const field of fields) {
    const value = input[field];
    if (value === '' || value === null || value === undefined || !Number.isFinite(Number(value))) {
      throw new ValidationError(field, 'Nhập một số hợp lệ.');
    }
    if (Number(value) < 0) throw new ValidationError(field, 'Giá trị không thể âm.');
    if (Number(value) > 1_000_000_000) throw new ValidationError(field, 'Nhập một số hợp lệ.');
  }
  if (!Number.isSafeInteger(Number(input.units))) throw new ValidationError('units', 'Số lượng phải là số nguyên.');
  for (const field of ['discountRate','feeRate']) {
    if (Number(input[field]) > 1) throw new ValidationError(field, 'Tỷ lệ phải nằm từ 0% đến 100%.');
  }

  const units = Number(input.units);
  const listPrice = Number(input.listPrice);
  const unitCost = Number(input.unitCost);
  const discountRate = Number(input.discountRate);
  const feeRate = Number(input.feeRate);
  const fixedFee = Number(input.fixedFee);
  const shipping = Number(input.shipping);
  const refunds = Number(input.refunds);
  const adSpend = Number(input.adSpend);
  const grossSales = cents(units * listPrice);
  const discount = cents(grossSales * discountRate);
  const netSales = cents(grossSales - discount);
  const variableFee = cents(netSales * feeRate);
  const profit = cents(netSales - variableFee - units * unitCost - fixedFee - shipping - refunds - adSpend);
  const margin = netSales === 0 ? null : Math.round((profit / netSales) * 10000) / 10000;
  const perUnitContribution = listPrice * (1 - discountRate) * (1 - feeRate) - unitCost;
  const fixedCosts = fixedFee + shipping + refunds + adSpend;
  const breakEvenUnits = perUnitContribution <= 0 ? null : fixedCosts === 0 ? 0 : Math.max(1, Math.ceil(fixedCosts / perUnitContribution));

  if ([grossSales, discount, netSales, variableFee, profit, margin, breakEvenUnits].some((value) => value !== null && (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER / 100))) {
    throw new ValidationError('units', 'Nhập một số hợp lệ.');
  }
  return { grossSales, discount, netSales, variableFee, profit, margin, breakEvenUnits };
}
