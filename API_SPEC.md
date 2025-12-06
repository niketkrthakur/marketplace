# API Specification for Checkout System

## Security Notice
⚠️ **IMPORTANT SECURITY NOTES:**
- Never expose secret keys on client-side code
- Publishable keys are okay for frontend
- Server must handle payment verification and webhook processing
- Use HTTPS in production environments
- Client-side verification is susceptible to tampering - always verify server-side

## Endpoints

### 1. Create Payment Session
`POST /api/create-payment`

**Description:** Creates a payment session with the payment gateway (Stripe/Razorpay)

**Request Body:**
```json
{
  "user": {
    "email": "customer@example.com",
    "name": "Customer Name"
  },
  "items": [
    {
      "id": 1,
      "title": "Product Title",
      "price": 299,
      "qty": 1
    }
  ],
  "amountTotal": 348.90,
  "currency": "INR",
  "shipping": {
    "name": "Customer Name",
    "email": "customer@example.com",
    "phone": "9876543210",
    "address": "123 Main St",
    "city": "City",
    "pincode": "123456",
    "country": "IN"
  }
}
```

**Response (Stripe):**
```json
{
  "success": true,
  "sessionId": "cs_test_...",
  "orderId": "ORDER-1234567890-1234",
  "amount": 34890,
  "currency": "INR"
}
```

**Response (Razorpay):**
```json
{
  "success": true,
  "orderId": "order_...",
  "amount": 34890,
  "currency": "INR",
  "key_id": "rzp_test_..."
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message"
}
```

### 2. Verify Payment
`POST /api/verify-payment`

**Description:** Verifies the payment status with the payment gateway

**Request Body:**
```json
{
  "orderId": "ORDER-1234567890-1234",
  "provider": "stripe|razorpay", // Payment gateway used
  "paymentData": {
    // Payment gateway specific data
    // For Stripe: { payment_intent_id: "pi_..." }
    // For Razorpay: { razorpay_order_id: "order_...", razorpay_payment_id: "pay_...", razorpay_signature: "..." }
  }
}
```

**Response:**
```json
{
  "success": true,
  "status": "confirmed|pending|failed",
  "orderId": "ORDER-1234567890-1234",
  "order": {
    "orderId": "ORDER-1234567890-1234",
    "items": [...],
    "shippingInfo": {...},
    "amounts": {...},
    "status": "confirmed",
    "createdAt": "2023-01-01T00:00:00Z"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message"
}
```

## Server Implementation Notes

### For Stripe Integration
1. Use Stripe Node.js library: `npm install stripe`
2. Server should create a Checkout Session using `stripe.checkout.sessions.create()`
3. After payment, Stripe redirects back to your success/cancel URLs
4. Verify payment on server using webhook or server-side verification

### For Razorpay Integration
1. Use Razorpay Node.js library: `npm install razorpay`
2. Create order on server using `razorpay.orders.create()`
3. Verify payment using `razorpay.payments.fetch(payment_id)` and signature verification
4. Handle webhooks for payment confirmation

## Example Server Code (Node.js/Express)

```javascript
const express = require('express');
const stripe = require('stripe')('sk_test_...'); // Replace with your secret key
const Razorpay = require('razorpay');

const app = express();
app.use(express.json());

// Create Stripe Payment Session
app.post('/api/create-payment', async (req, res) => {
  try {
    const { items, shipping, amountTotal, currency } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
              name: items[0].title
            },
            unit_amount: amountTotal * 100, // Amount in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${req.headers.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.origin}/cancel`,
      customer_email: req.body.user.email,
      shipping_address_collection: {
        allowed_countries: ['IN'],
      },
    });

    res.json({
      success: true,
      sessionId: session.id,
      orderId: session.id // You can create your own order ID
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Verify Payment
app.post('/api/verify-payment', async (req, res) => {
  try {
    const { orderId, provider, paymentData } = req.body;
    
    if (provider === 'stripe') {
      const session = await stripe.checkout.sessions.retrieve(orderId);
      const status = session.payment_status === 'paid' ? 'confirmed' : 'failed';
      
      // Process order based on status
      // Save to database
      // Send confirmation email
      
      res.json({
        success: true,
        status: status,
        orderId: orderId
      });
    } else if (provider === 'razorpay') {
      // Verify Razorpay payment
      // Process order and return status
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
```

## Example cURL Commands

**Create Payment:**
```bash
curl -X POST http://localhost:3000/api/create-payment \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "email": "customer@example.com",
      "name": "Customer Name"
    },
    "items": [
      {
        "title": "Product",
        "price": 299,
        "qty": 1
      }
    ],
    "amountTotal": 348.90,
    "currency": "INR",
    "shipping": {
      "name": "Customer Name",
      "email": "customer@example.com",
      "phone": "9876543210",
      "address": "123 Main St",
      "city": "City",
      "pincode": "123456",
      "country": "IN"
    }
  }'
```

**Verify Payment:**
```bash
curl -X POST http://localhost:3000/api/verify-payment \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "cs_test_...",
    "provider": "stripe",
    "paymentData": {
      "payment_intent_id": "pi_..."
    }
  }'
```

## Integration Notes
- Frontend should use publishable keys only
- Server handles secret keys and verification
- Webhooks recommended for reliable payment status updates
- Implement proper error handling and retry logic
- Test with payment gateway's test/sandbox environment first