import { useState } from 'react'
import { createPaymentOrderApi, verifyPaymentApi } from '../api/loanPaymentApi'

// stage: 'idle' | 'creating-order' | 'verifying' | 'error'
function EmiPaymentButton({ loanId, onPaymentSuccess }) {
  const [stage, setStage] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const handlePayClick = async () => {
    setErrorMessage('')
    setStage('creating-order')

    let orderData
    try {
      const response = await createPaymentOrderApi(loanId)
      orderData = response.data
    } catch (err) {
      setErrorMessage(err.response?.data?.error || 'Could not start payment. Please try again.')
      setStage('error')
      return
    }

    if (!window.Razorpay) {
      setErrorMessage('Payment widget failed to load. Please refresh the page and try again.')
      setStage('error')
      return
    }

    const options = {
      key: orderData.razorpayKeyId,
      amount: orderData.amountInPaise,
      currency: orderData.currency,
      order_id: orderData.razorpayOrderId,
      name: 'Core Banking',
      description: `Loan EMI Payment - Loan #${orderData.loanId}`,
      prefill: {
        name: orderData.customerName,
        email: orderData.customerEmail,
      },
      theme: { color: '#2F6FED' },
      handler: async (paymentResponse) => {
        // Popup closed successfully — do NOT treat as paid yet, verify first
        setStage('verifying')
        try {
          await verifyPaymentApi(
            paymentResponse.razorpay_order_id,
            paymentResponse.razorpay_payment_id,
            paymentResponse.razorpay_signature
          )
          setStage('idle')
          onPaymentSuccess()
        } catch (err) {
          setErrorMessage(
            err.response?.data?.error ||
              'Payment could not be verified. If money was deducted, it will be refunded automatically by Razorpay within a few days. Please contact support.'
          )
          setStage('error')
        }
      },
      modal: {
        ondismiss: () => {
          // User cancelled — normal, no error
          setStage('idle')
        },
      },
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
    setStage('idle') // widget takes over UI from here; handler/ondismiss drive the next state change
  }

  return (
    <div>
      <button
        onClick={handlePayClick}
        disabled={stage === 'creating-order' || stage === 'verifying'}
        className="btn-primary text-sm px-5 py-2.5"
      >
        {stage === 'creating-order' && 'Starting payment...'}
        {stage === 'verifying' && 'Verifying payment...'}
        {(stage === 'idle' || stage === 'error') && 'Pay EMI Now'}
      </button>

      {stage === 'verifying' && (
        <p className="text-text-muted text-xs mt-2">
          Confirming your payment with the bank — please don't close this page.
        </p>
      )}

      {errorMessage && (
        <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2 mt-3 max-w-md">
          {errorMessage}
        </p>
      )}

      <p className="text-text-muted text-xs mt-3">
        Test mode — use card <span className="font-mono">4111 1111 1111 1111</span>, any future expiry, any CVV.
      </p>
    </div>
  )
}

export default EmiPaymentButton