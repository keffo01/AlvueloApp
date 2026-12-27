export const API_ENDPOINTS_DEV = {
  auth: 'https://jfzj8yx48i.execute-api.us-east-2.amazonaws.com/Dev',
  googleAuth: 'https://ax5tvoeyb0.execute-api.us-east-2.amazonaws.com/dev',
  profile: 'https://euh4k782bh.execute-api.us-east-2.amazonaws.com/dev-profile',
  orders: 'https://mkc1x877vb.execute-api.us-east-2.amazonaws.com/orders-dev',
  cardPayment: 'https://mkc1x877vb.execute-api.us-east-2.amazonaws.com/orders-dev/pago-tarjeta',
  banners: 'https://2374i4xhvj.execute-api.us-east-2.amazonaws.com/dev-home/banners',
  search: 'https://8wv88dklpe.execute-api.us-east-2.amazonaws.com/dev-search/search',
  quickOptionsCatalog: 'https://js9mwdkefi.execute-api.us-east-2.amazonaws.com/dev-quickOptions/catalog',
  productCarousel: 'https://cxyirmqxo5.execute-api.us-east-2.amazonaws.com/dev-productCarousel/product-carousel',
  establishments: 'https://8bnz9a5r1j.execute-api.us-east-2.amazonaws.com/dev-establisment/establisment',
  establishmentsList: 'https://8bnz9a5r1j.execute-api.us-east-2.amazonaws.com/dev-establisment/establisment/list',
  combos: 'https://jfzj8yx48i.execute-api.us-east-2.amazonaws.com/Dev/combos',
} as const;

export const API_ENDPOINTS_PROD = {
  auth: 'https://jfzj8yx48i.execute-api.us-east-2.amazonaws.com/Auth-production',
//  googleAuth: 'https://ax5tvoeyb0.execute-api.us-east-2.amazonaws.com/dev',
  profile: 'https://euh4k782bh.execute-api.us-east-2.amazonaws.com/userProfile-production',
  orders: 'https://mkc1x877vb.execute-api.us-east-2.amazonaws.com/orders-production',
  cardPayment: 'https://mkc1x877vb.execute-api.us-east-2.amazonaws.com/orders-production/pago-tarjeta',
  banners: 'https://2374i4xhvj.execute-api.us-east-2.amazonaws.com/carousel-production/banners',
  search: 'https://8wv88dklpe.execute-api.us-east-2.amazonaws.com/search-production/search',
  quickOptionsCatalog: 'https://js9mwdkefi.execute-api.us-east-2.amazonaws.com/quickOptions-production/catalog',
  productCarousel: 'https://cxyirmqxo5.execute-api.us-east-2.amazonaws.com/productCarousel-production/product-carousel',
  establishments: 'https://8bnz9a5r1j.execute-api.us-east-2.amazonaws.com/establisment-production/establisment',
  establishmentsList: 'https://8bnz9a5r1j.execute-api.us-east-2.amazonaws.com/establisment-production/establisment/list',
  combos: 'https://jfzj8yx48i.execute-api.us-east-2.amazonaws.com/Auth-production/combos',
} as const;

export const API_ENDPOINTS_ACTIVE =
  process.env.EXPO_PUBLIC_API_ENV === 'production'
    ? API_ENDPOINTS_PROD
    : API_ENDPOINTS_DEV;
