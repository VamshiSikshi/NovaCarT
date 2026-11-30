import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import '../../styles/checkout.css'

function CheckoutPage() {
  const [cart, setCart] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showAddressForm, setShowAddressForm] = useState(false)
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [payment, setPayment] = useState(null)
  const [processingPayment, setProcessingPayment] = useState(false)
  const [brokenImages, setBrokenImages] = useState({})

  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    type: 'HOME',
  })

  useEffect(() => {
    const loadCheckoutData = async () => {
      try {
        const [cartResponse, addressResponse] = await Promise.all([
          api.get('/api/cart'),
          api.get('/api/addresses'),
        ])

        setCart(cartResponse.data)
        const addressList = Array.isArray(addressResponse.data)
          ? addressResponse.data
          : []
        setAddresses(addressList)

        if (addressList.length > 0) {
          setSelectedAddressId(addressList[0].id)
        }
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load checkout data.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadCheckoutData()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }))
  }

  const createAddress = async (event) => {
    event.preventDefault()

    try {
      const response = await api.post('/api/addresses', form)
      setAddresses((previousAddresses) => [...previousAddresses, response.data])
      setSelectedAddressId(response.data.id)
      setForm({
        fullName: '',
        phone: '',
        addressLine: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        type: 'HOME',
      })
      setShowAddressForm(false)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create address.')
    }
  }

  const placeOrder = async () => {
    if (!selectedAddressId) {
      setError('Please select a shipping address.')
      return
    }

    const cartItems = cart?.items || []
    if (cartItems.length === 0) {
      setError('Your cart is empty.')
      return
    }

    try {
      setPlacingOrder(true)
      setError('')

      const orderResponse = await api.post('/api/orders', {
          addressId: selectedAddressId,
          paymentMethod,
          items: cartItems.map((item) => ({
              productId: item.productId,
                quantity: item.quantity,
                })),
            })
        const order = orderResponse.data

        const paymentResponse = await api.get(
              `/api/orders/${order.id}/payment`
        )

        setPayment(paymentResponse.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.')
    } finally {
      setPlacingOrder(false)
    }
  }

  const processPayment = async (status) => {
    if (!payment) {
      return
    }

    try {
      setProcessingPayment(true)
      setError('')

      const response = await api.patch(
        `/api/orders/${payment.orderId}/payment`,
        { status }
      )

      if (response.data.status === 'SUCCESS') {
        navigate(`/orders/${payment.orderId}`)
      } else {
        setPayment(response.data)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process payment.')
    } finally {
      setProcessingPayment(false)
    }
  }

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString('en-IN')

  if (loading) {
    return (
      <main className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-loading">
            <span className="checkout-spinner" />
            <p>Preparing your checkout...</p>
          </div>
        </div>
      </main>
    )
  }

  if (!cart) {
    return (
      <main className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-error-state">
            <h1>Checkout unavailable</h1>
            <p>{error || 'Cart not found.'}</p>
            <button
              type="button"
              className="checkout-primary-button"
              onClick={() => navigate('/cart')}
            >
              <span>Return to cart</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </main>
    )
  }

  const cartItems = cart.items || []

  if (cartItems.length === 0 && !payment) {
    return (
      <main className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-error-state">
            <h1>Your cart is empty</h1>
            <p>
              Add something to your cart before continuing to checkout.
            </p>
            <button
              type="button"
              className="checkout-primary-button"
              onClick={() => navigate('/products')}
            >
              <span>Browse products</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <header className="checkout-header">
          <div>
            <span className="checkout-eyebrow">NOVACART / CHECKOUT</span>
            <h1>
              Complete your order<span>.</span>
            </h1>
            <p>
              Review your delivery address, payment method, and order summary.
            </p>
          </div>

          <button
            type="button"
            className="checkout-back"
            onClick={() => navigate('/cart')}
          >
            ← Back to cart
          </button>
        </header>

        {error && (
          <div className="checkout-alert" role="alert">
            <span className="checkout-alert-badge">!</span>
            <p>{error}</p>
            <button
              type="button"
              aria-label="Dismiss alert"
              onClick={() => setError('')}
            >
              ×
            </button>
          </div>
        )}

        {payment ? (
          <section className="payment-panel">
            <div className="payment-panel-header">
              <span className="checkout-eyebrow">PAYMENT SETTLEMENT</span>
              <h2>Review your payment</h2>
              <p>
                Your order has been created. Complete the payment to finalize
                your purchase.
              </p>
            </div>

            <div className="payment-info-grid">
              <div className="payment-info-tile">
                <span>Order ID</span>
                <strong>#{payment.orderId}</strong>
              </div>

              <div className="payment-info-tile">
                <span>Amount Payable</span>
                <strong>₹{formatCurrency(payment.amount)}</strong>
              </div>

              <div className="payment-info-tile">
                <span>Method</span>
                <strong>{payment.method}</strong>
              </div>

              <div className="payment-info-tile">
                <span>Status</span>
                <strong
                  className={`payment-status ${String(
                    payment.status
                  ).toLowerCase()}`}
                >
                  {payment.status}
                </strong>
              </div>
            </div>

            {(payment.status === 'PENDING' || payment.status === 'FAILED') && (
              <div className="payment-actions">
                <button
                  type="button"
                  className="checkout-primary-button"
                  disabled={processingPayment}
                  onClick={() => processPayment('SUCCESS')}
                >
                  <span>
                    {processingPayment
                      ? 'Processing...'
                      : `Pay ₹${formatCurrency(payment.amount)}`}
                  </span>
                  <span>→</span>
                </button>

                {payment.status === 'PENDING' && (
                  <button
                    type="button"
                    className="payment-failed-button"
                    disabled={processingPayment}
                    onClick={() => processPayment('FAILED')}
                  >
                    Simulate failed payment
                  </button>
                )}
              </div>
            )}

            {payment.status === 'SUCCESS' && (
              <div className="payment-success">
                <span className="payment-status-icon">✓</span>
                <div>
                  <strong>Payment successful</strong>
                  <p>Transaction ID: {payment.transactionId}</p>
                </div>
              </div>
            )}

            {payment.status === 'FAILED' && (
              <div className="payment-failed">
                <strong>Payment failed</strong>
                <p>Please retry payment or switch your payment method.</p>
              </div>
            )}
          </section>
        ) : (
          <div className="checkout-layout">
            <div className="checkout-main">
              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <div className="checkout-step">01</div>
                  <div>
                    <h2>Shipping address</h2>
                    <p>Where should we deliver your order?</p>
                  </div>
                </div>

                {addresses.length > 0 ? (
                  <div className="address-grid">
                    {addresses.map((address) => {
                      const isSelected = selectedAddressId === address.id
                      return (
                        <label
                          key={address.id}
                          className={`address-card ${
                            isSelected ? 'selected' : ''
                          }`}
                        >
                          <input
                            type="radio"
                            name="shippingAddress"
                            checked={isSelected}
                            onChange={() => setSelectedAddressId(address.id)}
                          />

                          <div className="address-radio">
                            <span />
                          </div>

                          <div className="address-content">
                            <div className="address-title">
                              <strong>{address.fullName}</strong>
                              <span className="address-type-pill">
                                {address.type}
                              </span>
                            </div>

                            <p>{address.addressLine}</p>
                            <p>
                              {address.city}, {address.state}{' '}
                              {address.postalCode}
                            </p>
                            <p>{address.country}</p>
                            <span className="address-phone">
                              {address.phone}
                            </span>
                          </div>
                        </label>
                      )
                    })}
                  </div>
                ) : (
                  <div className="no-address">
                    <span className="no-address-icon">+</span>
                    <div>
                      <strong>No saved address</strong>
                      <p>Add a delivery address to continue.</p>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="add-address-button"
                  onClick={() => setShowAddressForm(!showAddressForm)}
                >
                  <span>{showAddressForm ? '−' : '+'}</span>
                  {showAddressForm ? 'Cancel' : 'Add a new address'}
                </button>

                {showAddressForm && (
                  <form className="address-form" onSubmit={createAddress}>
                    <div className="form-grid">
                      <div className="form-field">
                        <label htmlFor="addr-fullName">Full name</label>
                        <input
                          id="addr-fullName"
                          name="fullName"
                          value={form.fullName}
                          onChange={handleChange}
                          placeholder="Your full name"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="addr-phone">Phone</label>
                        <input
                          id="addr-phone"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="Phone number"
                          required
                        />
                      </div>

                      <div className="form-field full">
                        <label htmlFor="addr-addressLine">Address</label>
                        <input
                          id="addr-addressLine"
                          name="addressLine"
                          value={form.addressLine}
                          onChange={handleChange}
                          placeholder="House number, street, area"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="addr-city">City</label>
                        <input
                          id="addr-city"
                          name="city"
                          value={form.city}
                          onChange={handleChange}
                          placeholder="City"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="addr-state">State</label>
                        <input
                          id="addr-state"
                          name="state"
                          value={form.state}
                          onChange={handleChange}
                          placeholder="State"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="addr-postalCode">Postal code</label>
                        <input
                          id="addr-postalCode"
                          name="postalCode"
                          value={form.postalCode}
                          onChange={handleChange}
                          placeholder="Postal code"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="addr-type">Address type</label>
                        <select
                          id="addr-type"
                          name="type"
                          value={form.type}
                          onChange={handleChange}
                        >
                          <option value="HOME">Home</option>
                          <option value="WORK">Work</option>
                          <option value="OTHER">Other</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label htmlFor="addr-country">Country</label>
                        <input
                          id="addr-country"
                          name="country"
                          value={form.country}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <button type="submit" className="save-address-button">
                      Save address
                    </button>
                  </form>
                )}
              </section>

              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <div className="checkout-step">02</div>
                  <div>
                    <h2>Payment method</h2>
                    <p>Choose how you would like to pay for your order.</p>
                  </div>
                </div>

                <div className="payment-methods">
                  <label
                    className={`payment-method ${
                      paymentMethod === 'COD' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === 'COD'}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />
                    <span className="payment-method-icon">₹</span>
                    <span className="payment-method-content">
                      <strong>Cash on Delivery</strong>
                      <small>Pay upon doorstep delivery</small>
                    </span>
                    <span className="payment-radio" />
                  </label>

                  <label
                    className={`payment-method ${
                      paymentMethod === 'UPI' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="UPI"
                      checked={paymentMethod === 'UPI'}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />
                    <span className="payment-method-icon">UPI</span>
                    <span className="payment-method-content">
                      <strong>UPI Instant</strong>
                      <small>Fast, zero-fee digital payment</small>
                    </span>
                    <span className="payment-radio" />
                  </label>

                  <label
                    className={`payment-method ${
                      paymentMethod === 'CARD' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="CARD"
                      checked={paymentMethod === 'CARD'}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    />
                    <span className="payment-method-icon">CRD</span>
                    <span className="payment-method-content">
                      <strong>Credit / Debit Card</strong>
                      <small>Visa, Mastercard &amp; RuPay</small>
                    </span>
                    <span className="payment-radio" />
                  </label>
                </div>
              </section>
            </div>

            <aside className="checkout-summary">
              <div className="summary-heading">
                <span className="checkout-eyebrow">YOUR ORDER</span>
                <h2>Order summary</h2>
              </div>

              <div className="summary-products">
                {cartItems.map((item) => (
                  <div className="summary-product" key={item.id}>
                    <div className="summary-product-image">
                      {item.imageUrl && !brokenImages[item.id] ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          onError={() =>
                            setBrokenImages((prev) => ({
                              ...prev,
                              [item.id]: true,
                            }))
                          }
                        />
                      ) : (
                        <span>NC</span>
                      )}
                      <small>{item.quantity}</small>
                    </div>

                    <div className="summary-product-info">
                      <strong>{item.productName}</strong>
                      <span>
                        ₹{formatCurrency(item.price)} × {item.quantity}
                      </span>
                    </div>

                    <strong className="summary-subtotal">
                      ₹{formatCurrency(item.subtotal)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-divider" />

              <div className="summary-lines">
                <div>
                  <span>Subtotal</span>
                  <strong>₹{formatCurrency(cart.total)}</strong>
                </div>

                <div>
                  <span>Delivery</span>
                  <strong className="free">FREE</strong>
                </div>
              </div>

              <div className="summary-total">
                <div>
                  <strong>Total</strong>
                  <small>Inclusive of applicable taxes</small>
                </div>

                <strong>₹{formatCurrency(cart.total)}</strong>
              </div>

              <button
                type="button"
                className="checkout-primary-button"
                disabled={!selectedAddressId || placingOrder}
                onClick={placeOrder}
              >
                <span>
                  {placingOrder
                    ? 'Creating order...'
                    : 'Continue to payment'}
                </span>
                <span>→</span>
              </button>

              <div className="checkout-security">
                <span className="checkout-security-icon">✓</span>
                <div>
                  <strong>Encrypted checkout</strong>
                  <small>Your order &amp; address details are protected.</small>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}

export default CheckoutPage