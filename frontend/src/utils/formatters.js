export const PROPERTY_TYPES = ['Apartment', 'House', 'Villa', 'Condo', 'Office'];

export const POPULAR_CITIES = [
  { name: 'Noida, UP', label: 'Noida', subtitle: 'Expressway & Sector 150' },
  { name: 'Gurugram, Haryana', label: 'Gurugram', subtitle: 'Golf Course & CyberHub' },
  { name: 'Greater Noida, UP', label: 'Greater Noida', subtitle: 'Techzone & Pari Chowk' },
  { name: 'Delhi, NCR', label: 'Delhi NCR', subtitle: 'GK II, Vasant Kunj & Dwarka' },
  { name: 'Mumbai, Maharashtra', label: 'Mumbai', subtitle: 'Powai & Prime Hubs' },
  { name: 'Bengaluru, Karnataka', label: 'Bengaluru', subtitle: 'Whitefield Tech Corridor' },
];

export const formatIndianCurrency = (price) => {
  const num = Number(price) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatCompactINR = (price) => {
  const num = Number(price) || 0;
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2).replace(/\.00$/, '')} Lac`;
  }
  return formatIndianCurrency(num);
};

export const formatPricePerSqft = (price, area) => {
  if (!area || area <= 0) return null;
  const perSqft = Math.round(Number(price) / Number(area));
  return `${formatIndianCurrency(perSqft)}/sq.ft.`;
};
