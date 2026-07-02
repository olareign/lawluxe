// app/admin/orders/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Eye, MessageCircle } from 'lucide-react'
import DataTable from '@/components/admin/DataTable'
import OrderStatusBadge from '@/components/admin/OrderStatusBadge'
import Modal from '@/components/ui/Modal'
import { formatPrice } from '@/lib/utils'
import type { Order } from '@/types'

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  const fetchOrders = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/orders')
      const data = await res.json()
      setOrders(data.data ?? [])
    } catch (err) {
      console.error('Failed to fetch orders:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const updateStatus = async (id: string, status: Order['status']) => {
    setIsUpdating(true)
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      if (res.ok) {
        setOrders(orders.map((o) => o.id === id ? { ...o, status } : o))
        if (selectedOrder?.id === id) {
          setSelectedOrder({ ...selectedOrder, status })
        }
      }
    } catch (err) {
      console.error('Update failed:', err)
    } finally {
      setIsUpdating(false)
    }
  }

  const columns = [
    {
      key: 'order_number',
      header: 'Order #',
      sortable: true,
      render: (o: Order) => <span className="font-mono font-medium">{o.order_number}</span>
    },
    {
      key: 'customer_name',
      header: 'Customer',
      sortable: true,
      render: (o: Order) => (
        <div>
          <p className="font-medium text-brand-navy">{o.customer_name}</p>
          <p className="text-xs text-gray-400">{o.customer_phone}</p>
        </div>
      )
    },
    {
      key: 'total_price',
      header: 'Total',
      sortable: true,
      render: (o: Order) => <span className="font-medium">{formatPrice(o.total_price)}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (o: Order) => <OrderStatusBadge status={o.status} />
    },
    {
      key: 'created_at',
      header: 'Date',
      sortable: true,
      render: (o: Order) => new Date(o.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })
    },
    {
      key: 'actions',
      header: '',
      render: (o: Order) => (
        <div className="flex items-center justify-end gap-2">
          <button 
            onClick={() => setSelectedOrder(o)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <a 
            href={`https://wa.me/${o.customer_phone.replace(/\+/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg hover:bg-green-50 text-gray-400 hover:text-[#25D366] transition-all"
            title="Chat on WhatsApp"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Orders</h1>
        <p className="font-body text-sm text-gray-500">Track and manage WhatsApp orders.</p>
      </div>

      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={orders}
          isLoading={isLoading}
          searchKey="customer_name"
          searchPlaceholder="Search by customer name..."
          tableClassName="min-w-[720px]"
        />
      </div>

      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.order_number}`}
        maxWidth="lg"
      >
        {selectedOrder && (
          <div className="space-y-8">
            {/* Customer Info */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Customer</p>
                <p className="font-medium text-brand-navy">{selectedOrder.customer_name}</p>
                <p className="text-sm text-gray-500">{selectedOrder.customer_phone}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Date</p>
                <p className="font-medium text-brand-navy">
                  {new Date(selectedOrder.created_at).toLocaleString('en-NG')}
                </p>
              </div>
            </div>

            {/* Status Manager */}
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {(['pending', 'confirmed', 'completed', 'cancelled'] as const).map((s) => (
                  <button
                    key={s}
                    disabled={isUpdating || selectedOrder.status === s}
                    onClick={() => updateStatus(selectedOrder.id, s)}
                    className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all ${
                      selectedOrder.status === s
                        ? 'bg-brand-navy text-brand-cream border-brand-navy'
                        : 'bg-white text-gray-500 border-gray-200 hover:border-brand-gold hover:text-brand-navy'
                    } disabled:opacity-50`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Items */}
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Order Items</p>
              <div className="space-y-3">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="flex gap-4 p-3 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-sm font-medium text-brand-navy">
                        {item.quantity}x {item.product.name}
                      </p>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
                        {Object.entries(item.selectedOptions).map(([key, val]) => (
                          <span key={key} className="text-[10px] text-gray-400">
                            <span className="capitalize">{key}:</span> {val}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-body text-sm font-medium text-brand-navy">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {formatPrice(item.unitPrice)} each
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="pt-6 border-t border-gray-100 flex justify-between items-center">
              <p className="font-display text-lg font-medium text-brand-navy">Total Amount</p>
              <p className="font-display text-2xl font-semibold text-brand-gold">
                {formatPrice(selectedOrder.total_price)}
              </p>
            </div>

            {selectedOrder.notes && (
              <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-100">
                <p className="text-[10px] font-semibold text-yellow-700 uppercase tracking-widest mb-1">Notes</p>
                <p className="text-sm text-yellow-800">{selectedOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
