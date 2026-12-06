const categories = 'seeds fertilizers pesticides insecticides herbicides fungicides equipment tools irrigation'.split(' ')
const crops = 'rice paddy cotton wheat soybean maize sugarcane onion tomato chickpea groundnut millet sorghum'.split(' ')
const units = 'bag bags packet packets bottle bottles kg litre liter'.split(' ')
const known = new Set([...categories, ...crops, ...units])

export function domainText(value: string, t: (key: string) => string) {
  return known.has(value.trim().toLowerCase()) ? t(value.trim()) : value
}
