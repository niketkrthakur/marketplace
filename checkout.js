/**
 * Checkout System - Client-only Demo + Production-ready Integration
 * 
 * Configuration & Setup:
 * - For client-only demo: Use initCheckout() with mocked cart data
 * - For production: Set API_URL and use real payment gateway integration
 * - Supports multiple payment methods: COD, Mock Card (demo), Card (production), UPI (production)
 * 
 * Security Notes:
 * - Never expose secret keys on client side
 * - Publishable keys are okay for frontend
 * - Server-side verification required for production
 * - Use HTTPS in production environments
 * 
 * Files to edit for gateway keys:
 * - checkout.js: API_URL, GATEWAY_PUBLISHABLE_KEY constants
 * 
 * Test Instructions:
 * Demo:
 * 1. Add sample cart to localStorage
 * 2. Call initCheckout() with container selector
 * 3. Fill shipping info, select payment method
 * 4. Test success/failure flows
 * 
 * Production:
 * 1. Replace placeholders with real server URLs
 * 2. Use test keys for initial integration
 * 3. Follow provider's API docs for complete setup
 */


// Configuration
const API_URL = '/api'; // Replace with your actual API endpoint in production
const GATEWAY_PUBLISHABLE_KEY = 'pk_test_...'; // Replace with actual publishable key in production

// Main initialization function
function initCheckout(config) {
    const {
        containerSelector,
        cartGetter,
        onOrderConfirmed
    } = config;

    // Get DOM elements
    const checkoutBtn = document.querySelector(containerSelector);
    const modal = document.getElementById('checkout-modal');
    const overlay = document.getElementById('checkout-overlay');
    const closeBtn = document.getElementById('checkout-close');
    const shippingForm = document.getElementById('shipping-form');
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const cardInputSection = document.getElementById('card-input');
    const checkoutPayBtn = document.getElementById('checkout-pay');
    const checkoutBackBtn = document.getElementById('checkout-back');
    
    // Popup elements
    const successPopup = document.getElementById('success-popup');
    const errorPopup = document.getElementById('error-popup');
    const processingPopup = document.getElementById('processing-popup');
    const errorMessageEl = document.getElementById('error-message');
    const successOrderIdEl = document.getElementById('success-order-id');
    
    // Initialize
    setupEventListeners();
    updateUI();

    function setupEventListeners() {
        // Checkout button click
        checkoutBtn?.addEventListener('click', () => {
            openCheckoutModal();
        });

        // Close modal
        closeBtn?.addEventListener('click', closeCheckoutModal);
        overlay?.addEventListener('click', closeCheckoutModal);

        // Payment method change
        paymentRadios.forEach(radio => {
            radio.addEventListener('change', handlePaymentMethodChange);
        });

        // Form validation
        shippingForm.addEventListener('input', validateForm);

        // Pay button
        checkoutPayBtn?.addEventListener('click', handlePayment);

        // Back button
        checkoutBackBtn?.addEventListener('click', closeCheckoutModal);

        // Popup event listeners
        document.getElementById('success-popup-overlay')?.addEventListener('click', closeSuccessPopup);
        document.getElementById('error-popup-overlay')?.addEventListener('click', closeErrorPopup);
        document.getElementById('retry-payment-btn')?.addEventListener('click', retryPayment);
        document.getElementById('view-order-btn')?.addEventListener('click', closeSuccessPopup);
        document.getElementById('continue-shopping-btn')?.addEventListener('click', closeSuccessPopup);

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (modal.style.display === 'block') closeCheckoutModal();
                if (successPopup.style.display === 'block') closeSuccessPopup();
                if (errorPopup.style.display === 'block') closeErrorPopup();
            }
        });
    }

    function openCheckoutModal() {
        // Get cart data
        const cartData = cartGetter();
        if (!cartData || !cartData.items || cartData.items.length === 0) {
            alert('Cart is empty!');
            return;
        }

        // Update order summary
        updateOrderSummary(cartData);

        // Reset form
        resetForm();

        // Show modal
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);

        // Lock body scroll
        document.body.style.overflow = 'hidden';
    }

    function closeCheckoutModal() {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);

        // Unlock body scroll
        document.body.style.overflow = '';
    }

    function handlePaymentMethodChange(e) {
        const selectedMethod = e.target.value;
        
        // Show/hide card input based on selection
        if (selectedMethod === 'mock-card' || selectedMethod === 'card') {
            cardInputSection.style.display = 'block';
        } else {
            cardInputSection.style.display = 'none';
        }
    }

    function validateForm() {
        const formData = getFormData();
        let isValid = true;

        // Validate required fields
        if (!formData.name.trim()) {
            showError('name', 'Name is required');
            isValid = false;
        } else {
            clearError('name');
        }

        if (!formData.email.trim() || !isValidEmail(formData.email)) {
            showError('email', 'Valid email is required');
            isValid = false;
        } else {
            clearError('email');
        }

        if (!formData.phone.trim() || formData.phone.length < 10) {
            showError('phone', 'Valid phone number is required');
            isValid = false;
        } else {
            clearError('phone');
        }

        if (!formData.address.trim()) {
            showError('address', 'Address is required');
            isValid = false;
        } else {
            clearError('address');
        }

        if (!formData.city.trim()) {
            showError('city', 'City is required');
            isValid = false;
        } else {
            clearError('city');
        }

        if (!formData.pincode.trim() || formData.pincode.length !== 6) {
            showError('pincode', 'Valid pincode is required');
            isValid = false;
        } else {
            clearError('pincode');
        }

        if (!formData.country.trim()) {
            showError('country', 'Country is required');
            isValid = false;
        } else {
            clearError('country');
        }

        // Validate card fields if card payment is selected
        const selectedPayment = document.querySelector('input[name="payment"]:checked').value;
        if (selectedPayment === 'mock-card' || selectedPayment === 'card') {
            const cardNumber = document.getElementById('card-number').value.replace(/\s/g, '');
            const cardExpiry = document.getElementById('card-expiry').value;
            const cardCvv = document.getElementById('card-cvv').value;

            if (!cardNumber || cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
                showError('card-number', 'Valid 16-digit card number required');
                isValid = false;
            } else {
                clearError('card-number');
            }

            if (!cardExpiry || !/^\d{2}\/\d{2}$/.test(cardExpiry)) {
                showError('card-expiry', 'Valid expiry (MM/YY) required');
                isValid = false;
            } else {
                clearError('card-expiry');
            }

            if (!cardCvv || cardCvv.length !== 3 || !/^\d+$/.test(cardCvv)) {
                showError('card-cvv', 'Valid 3-digit CVV required');
                isValid = false;
            } else {
                clearError('card-cvv');
            }
        }

        return isValid;
    }

    function getFormData() {
        return {
            name: document.getElementById('shipping-name').value,
            email: document.getElementById('shipping-email').value,
            phone: document.getElementById('shipping-phone').value,
            address: document.getElementById('shipping-address').value,
            city: document.getElementById('shipping-city').value,
            pincode: document.getElementById('shipping-pincode').value,
            country: document.getElementById('shipping-country').value,
            cardNumber: document.getElementById('card-number').value,
            cardExpiry: document.getElementById('card-expiry').value,
            cardCvv: document.getElementById('card-cvv').value
        };
    }

    function showError(field, message) {
        const errorEl = document.getElementById(`${field}-error`);
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.add('show');
        }
    }

    function clearError(field) {
        const errorEl = document.getElementById(`${field}-error`);
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.classList.remove('show');
        }
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function updateOrderSummary(cartData) {
        const subtotal = cartData.subtotal;
        const shipping = calculateShipping(subtotal); // Free if over 500
        const tax = calculateTax(subtotal + shipping);
        const total = subtotal + shipping + tax;

        // Update items list
        const itemsContainer = document.getElementById('order-items');
        itemsContainer.innerHTML = '';
        cartData.items.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'order-item';
            itemEl.innerHTML = `
                <div class="item-title">${item.title}</div>
                <div class="item-qty">×${item.qty}</div>
                <div class="item-price">₹${(item.price * item.qty).toFixed(2)}</div>
            `;
            itemsContainer.appendChild(itemEl);
        });

        // Update amounts
        document.getElementById('subtotal-amount').textContent = `₹${subtotal.toFixed(2)}`;
        document.getElementById('shipping-amount').textContent = `₹${shipping.toFixed(2)}`;
        document.getElementById('tax-amount').textContent = `₹${tax.toFixed(2)}`;
        document.getElementById('total-amount').textContent = `₹${total.toFixed(2)}`;
    }

    function calculateShipping(subtotal) {
        // Free shipping for orders over ₹500
        return subtotal > 500 ? 0 : 50; // Fixed ₹50 shipping
    }

    function calculateTax(amount) {
        // 5% tax
        return amount * 0.05;
    }

    function handlePayment() {
        if (!validateForm()) {
            return;
        }

        const formData = getFormData();
        const selectedPayment = document.querySelector('input[name="payment"]:checked').value;

        // Process payment based on selected method
        switch (selectedPayment) {
            case 'cod':
                processCODPayment(formData);
                break;
            case 'mock-card':
                processMockCardPayment(formData);
                break;
            case 'card':
                processCardPayment(formData);
                break;
            case 'upi':
                processUPIPayment(formData);
                break;
            default:
                showError('', 'Please select a payment method');
        }
    }

    function processCODPayment(formData) {
        showProcessingPopup();

        // Simulate API call delay
        setTimeout(() => {
            try {
                // Generate order ID
                const orderId = `ORDER-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
                
                // Create order object
                const cartData = cartGetter();
                const subtotal = cartData.subtotal;
                const shipping = calculateShipping(subtotal);
                const tax = calculateTax(subtotal + shipping);
                const total = subtotal + shipping + tax;

                const order = {
                    orderId,
                    items: cartData.items,
                    shippingInfo: {
                        name: formData.name,
                        email: formData.email,
                        phone: formData.phone,
                        address: formData.address,
                        city: formData.city,
                        pincode: formData.pincode,
                        country: formData.country
                    },
                    amounts: {
                        subtotal,
                        shipping,
                        tax,
                        total
                    },
                    paymentMethod: 'cod',
                    status: 'confirmed',
                    createdAt: new Date().toISOString()
                };

                // Save to localStorage
                saveOrder(order);

                // Reduce cart only after successful payment
                // localStorage.removeItem('cart'); // Remove this line - cart should only be cleared after successful payment

                // Update UI
                hideProcessingPopup();
                showSuccessPopup(orderId);

                // Trigger custom event
                window.dispatchEvent(new CustomEvent('orderConfirmed', { detail: order }));

                // Call callback
                onOrderConfirmed && onOrderConfirmed(order);

            } catch (error) {
                hideProcessingPopup();
                showErrorPopup('Failed to process COD payment. Please try again.');
            }
        }, 1000);
    }

    function processMockCardPayment(formData) {
        showProcessingPopup();

        // Simulate card processing (3D Secure simulation)
        setTimeout(() => {
            // Randomly succeed (85%) or fail (15%)
            const isSuccess = Math.random() < 0.85;

            if (isSuccess) {
                try {
                    // Generate order ID
                    const orderId = `ORDER-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
                    
                    // Create order object
                    const cartData = cartGetter();
                    const subtotal = cartData.subtotal;
                    const shipping = calculateShipping(subtotal);
                    const tax = calculateTax(subtotal + shipping);
                    const total = subtotal + shipping + tax;

                    const order = {
                        orderId,
                        items: cartData.items,
                        shippingInfo: {
                            name: formData.name,
                            email: formData.email,
                            phone: formData.phone,
                            address: formData.address,
                            city: formData.city,
                            pincode: formData.pincode,
                            country: formData.country
                        },
                        amounts: {
                            subtotal,
                            shipping,
                            tax,
                            total
                        },
                        paymentMethod: 'mock-card',
                        status: 'confirmed',
                        createdAt: new Date().toISOString()
                    };

                    // Save to localStorage
                    saveOrder(order);

                    // Reduce cart only after successful payment
                    localStorage.removeItem('cart'); // This should be kept as it's for successful payment

                    // Update UI
                    hideProcessingPopup();
                    showSuccessPopup(orderId);

                    // Trigger custom event
                    window.dispatchEvent(new CustomEvent('orderConfirmed', { detail: order }));

                    // Call callback
                    onOrderConfirmed && onOrderConfirmed(order);

                } catch (error) {
                    hideProcessingPopup();
                    showErrorPopup('Failed to process payment. Please try again.');
                }

            } else {
                hideProcessingPopup();
                showErrorPopup('Payment failed. Please check your card details and try again.');
            }
        }, 3000); // 3 seconds for processing simulation
    }

    function processCardPayment(formData) {
        // For production - make API call to create payment session
        showProcessingPopup();

        // TODO: Replace with real API call to create payment session
        // This is where you would call your backend to create a payment session with Stripe/Razorpay
        setTimeout(() => {
            hideProcessingPopup();
            showErrorPopup('Card payment gateway integration is not configured. Please contact support.');
        }, 1000);

        // Production implementation would be:
        /*
        fetch(`${API_URL}/create-payment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user: {
                    email: formData.email,
                    name: formData.name
                },
                items: cartGetter().items,
                amountTotal: calculateTotal(),
                currency: 'INR',
                shipping: {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    address: formData.address,
                    city: formData.city,
                    pincode: formData.pincode,
                    country: formData.country
                }
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.sessionId) {
                // Redirect to payment gateway
                if (window.Stripe) {
                    // Use Stripe Checkout
                    stripe.redirectToCheckout({ sessionId: data.sessionId });
                } else if (window.Razorpay) {
                    // Use Razorpay checkout
                    var options = {
                        key: GATEWAY_PUBLISHABLE_KEY,
                        order_id: data.orderId,
                        handler: function(response) {
                            // Verify payment
                            verifyPayment(data.orderId, 'razorpay', response);
                        }
                    };
                    var rzp = new Razorpay(options);
                    rzp.open();
                }
            } else {
                showErrorPopup(data.error || 'Failed to create payment session');
            }
        })
        .catch(error => {
            hideProcessingPopup();
            showErrorPopup('Failed to create payment session. Please try again.');
        });
        */
    }

    function processUPIPayment(formData) {
        // For production - UPI integration
        showProcessingPopup();

        // TODO: Replace with real UPI implementation
        setTimeout(() => {
            hideProcessingPopup();
            showErrorPopup('UPI payment gateway integration is not configured. Please select another method.');
        }, 1000);

        // Production UPI implementation would open UPI app or QR code
    }

    function showProcessingPopup() {
        processingPopup.style.display = 'flex';
        setTimeout(() => {
            processingPopup.classList.add('active');
        }, 10);
    }

    function hideProcessingPopup() {
        processingPopup.classList.remove('active');
        setTimeout(() => {
            processingPopup.style.display = 'none';
        }, 300);
    }

    function showSuccessPopup(orderId) {
        successOrderIdEl.textContent = orderId;
        successPopup.style.display = 'flex';
        setTimeout(() => {
            successPopup.classList.add('active');
        }, 10);
    }

    function closeSuccessPopup() {
        successPopup.classList.remove('active');
        setTimeout(() => {
            successPopup.style.display = 'none';
            closeCheckoutModal(); // Close main modal too
        }, 300);
    }

    function showErrorPopup(message) {
        errorMessageEl.textContent = message;
        errorPopup.style.display = 'flex';
        setTimeout(() => {
            errorPopup.classList.add('active');
        }, 10);
    }

    function closeErrorPopup() {
        errorPopup.classList.remove('active');
        setTimeout(() => {
            errorPopup.style.display = 'none';
        }, 300);
    }

    function retryPayment() {
        closeErrorPopup();
    }

    function saveOrder(order) {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
    }

    function updateUI() {
        // Update payment methods based on environment
        const isDemo = true; // Set to false for production
        document.getElementById('card-method').style.display = isDemo ? 'none' : 'flex';
        document.getElementById('upi-method').style.display = isDemo ? 'none' : 'flex';
    }

    function resetForm() {
        // Clear form errors
        document.querySelectorAll('.error-message').forEach(el => {
            el.textContent = '';
            el.classList.remove('show');
        });

        // Reset form fields
        document.getElementById('shipping-form').reset();

        // Select COD by default
        document.querySelector('input[name="payment"][value="cod"]').checked = true;
        
        // Hide card input
        cardInputSection.style.display = 'none';
    }

    function calculateTotal() {
        const cartData = cartGetter();
        const subtotal = cartData.subtotal;
        const shipping = calculateShipping(subtotal);
        const tax = calculateTax(subtotal + shipping);
        return subtotal + shipping + tax;
    }
}

// Export for external use
window.initCheckout = initCheckout;

// Demo utility functions
window.checkoutUtils = {
    // Add sample cart for testing
    addSampleCart: () => {
        const sampleCart = [
            { id: 1, title: 'Bamboo Handicraft', price: 299, qty: 1 },
            { id: 2, title: 'Tribal Painting', price: 499, qty: 1 },
            { id: 3, title: 'Lac Bangles', price: 199, qty: 2 }
        ];
        localStorage.setItem('cart', JSON.stringify(sampleCart));
    },
    
    // Get current orders
    getOrders: () => {
        return JSON.parse(localStorage.getItem('orders') || '[]');
    },
    
    // Clear all test data
    clearTestData: () => {
        localStorage.removeItem('cart');
        localStorage.removeItem('orders');
    }
};