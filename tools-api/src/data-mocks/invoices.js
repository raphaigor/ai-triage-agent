export const invoices = [
  {
    id: 'inv_001',
    customerId: 'cus_001',
    month: '2026-05',
    amount: 189.9,
    status: 'open',
    dueDate: '2026-06-10',
    paymentUrl: 'https://payments.demo/inv_001'
  },

  {
    id: 'inv_002',
    customerId: 'cus_001',
    month: '2026-04',
    amount: 189.9,
    status: 'paid',
    dueDate: '2026-05-10',
    paymentDate: '2026-05-08'
  },

  {
    id: 'inv_003',
    customerId: 'cus_002',
    month: '2026-05',
    amount: 499.9,
    status: 'paid',
    dueDate: '2026-06-05',
    paymentDate: '2026-06-01'
  },

  {
    id: 'inv_004',
    customerId: 'cus_003',
    month: '2026-05',
    amount: 89.9,
    status: 'overdue',
    dueDate: '2026-06-01'
  }
]
