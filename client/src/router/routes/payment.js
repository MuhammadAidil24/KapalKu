﻿export default [
  {
    path: '/pembayaran/:bookingCode',
    name: 'payment',
    meta: { requiresAuth: true },
    component: () => import('@/views/payment/PaymentView.vue'),
  },
  {
    path: '/petugas/loket',
    name: 'loket',
    meta: { requiresAuth: true, roles: ['PETUGAS'] },
    component: () => import('@/views/payment/LoketView.vue'),
  },
]
