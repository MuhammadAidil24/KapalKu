export default [
  { path: '/pembayaran/:bookingCode', name: 'payment', component: () => import('@/views/payment/PaymentView.vue') },
]
