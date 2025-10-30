// Discount codes with their values
const discountCodes = {
    'SAVE10': { type: 'percentage', value: 10, message: '10% discount applied!' },
    'WELCOME15': { type: 'percentage', value: 15, message: '15% welcome discount applied!' },
    'SUMMER20': { type: 'percentage', value: 20, message: '20% summer discount applied!' },
    'FREESHIP': { type: 'fixed', value: 5.99, message: 'Free shipping applied!' }
};

// Order details
const order = {
    subtotal: 105.97,
    shipping: 5.99,
    discount: 0,
    discountType: null,
    finalTotal: 105.97
};

// DOM Elements
const discountCodeInput = document.getElementById('discountCode');
const applyDiscountBtn = document.getElementById('applyDiscountBtn');
const discountMessage = document.getElementById('discountMessage');
const discountInfo = document.getElementById('discountInfo');
const discountAmount = document.getElementById('discountAmount');
const finalTotal = document.getElementById('finalTotal');
const submitTotal = document.getElementById('submitTotal');
const modalTotal = document.getElementById('modalTotal');
const checkoutForm = document.getElementById('checkoutForm');
const successModal = document.getElementById('successModal');
const closeModal = document.getElementById('closeModal');

// Validation patterns
const validationPatterns = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^[\+]?[1-9][\d]{0,15}$/,
    zipCode: /^\d{5}(-\d{4})?$/,
    cardNumber: /^\d{16}$/,
    expiryDate: /^(0[1-9]|1[0-2])\/([0-9]{2})$/,
    cvv: /^\d{3,4}$/
};

// Initialize the application
function init() {
    setupEventListeners();
    updateTotals();
}

// Set up event listeners
function setupEventListeners() {
    applyDiscountBtn.addEventListener('click', applyDiscount);
    discountCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyDiscount();
        }
    });

    // Real-time validation
    setupRealTimeValidation();

    // Form submission
    checkoutForm.addEventListener('submit', handleFormSubmit);

    // Modal close
    closeModal.addEventListener('click', () => {
        successModal.classList.add('hidden');
        checkoutForm.reset();
        resetDiscount();
    });

    // Format card number input
    document.getElementById('cardNumber').addEventListener('input', formatCardNumber);
    document.getElementById('expiryDate').addEventListener('input', formatExpiryDate);
}

// Setup real-time validation for form fields
function setupRealTimeValidation() {
    const fields = [
        { id: 'fullName', validator: validateRequired },
        { id: 'email', validator: validateEmail },
        { id: 'phone', validator: validatePhone },
        { id: 'address', validator: validateRequired },
        { id: 'city', validator: validateRequired },
        { id: 'state', validator: validateRequired },
        { id: 'zipCode', validator: validateZipCode },
        { id: 'cardNumber', validator: validateCardNumber },
        { id: 'expiryDate', validator: validateExpiryDate },
        { id: 'cvv', validator: validateCVV },
        { id: 'cardName', validator: validateRequired }
    ];

    fields.forEach(field => {
        const element = document.getElementById(field.id);
        element.addEventListener('blur', () => field.validator(element));
        element.addEventListener('input', () => clearError(element));
    });
}

// Apply discount code
function applyDiscount() {
    const code = discountCodeInput.value.trim().toUpperCase();
    const discount = discountCodes[code];

    if (discount) {
        // Calculate discount
        let discountValue = 0;
        
        if (discount.type === 'percentage') {
            discountValue = (order.subtotal * discount.value) / 100;
        } else if (discount.type === 'fixed') {
            discountValue = discount.value;
        }

        order.discount = discountValue;
        order.discountType = discount.type;
        order.finalTotal = order.subtotal - discountValue;

        // Update UI
        discountMessage.textContent = discount.message;
        discountMessage.className = 'discount-message valid';
        discountInfo.classList.remove('hidden');
        discountAmount.textContent = `-$${discountValue.toFixed(2)}`;

        updateTotals();
        
        // Disable discount input after successful application
        discountCodeInput.disabled = true;
        applyDiscountBtn.disabled = true;
    } else {
        discountMessage.textContent = 'Invalid discount code. Please try again.';
        discountMessage.className = 'discount-message invalid';
    }
}

// Reset discount
function resetDiscount() {
    order.discount = 0;
    order.discountType = null;
    order.finalTotal = order.subtotal;
    
    discountCodeInput.value = '';
    discountCodeInput.disabled = false;
    applyDiscountBtn.disabled = false;
    discountMessage.textContent = '';
    discountInfo.classList.add('hidden');
    
    updateTotals();
}

// Update all total displays
function updateTotals() {
    finalTotal.textContent = order.finalTotal.toFixed(2);
    submitTotal.textContent = order.finalTotal.toFixed(2);
    modalTotal.textContent = order.finalTotal.toFixed(2);
}

// Format card number with spaces
function formatCardNumber(e) {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = '';
    
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
            formattedValue += ' ';
        }
        formattedValue += value[i];
    }
    
    e.target.value = formattedValue;
}

// Format expiry date
function formatExpiryDate(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
        e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
    } else {
        e.target.value = value;
    }
}

// Validation functions
function validateRequired(field) {
    const value = field.value.trim();
    const isValid = value.length > 0;
    
    if (!isValid) {
        showError(field, 'This field is required');
    } else {
        showValid(field);
    }
    
    return isValid;
}

function validateEmail(field) {
    const value = field.value.trim();
    const isValid = validationPatterns.email.test(value);
    
    if (!isValid) {
        showError(field, 'Please enter a valid email address');
    } else {
        showValid(field);
    }
    
    return isValid;
}

function validatePhone(field) {
    const value = field.value.replace(/\D/g, '');
    const isValid = validationPatterns.phone.test(value);
    
    if (!isValid) {
        showError(field, 'Please enter a valid phone number');
    } else {
        showValid(field);
    }
    
    return isValid;
}

function validateZipCode(field) {
    const value = field.value.trim();
    const isValid = validationPatterns.zipCode.test(value);
    
    if (!isValid) {
        showError(field, 'Please enter a valid ZIP code');
    } else {
        showValid(field);
    }
    
    return isValid;
}

function validateCardNumber(field) {
    const value = field.value.replace(/\s/g, '');
    const isValid = validationPatterns.cardNumber.test(value) && luhnCheck(value);
    
    if (!isValid) {
        showError(field, 'Please enter a valid card number');
    } else {
        showValid(field);
    }
    
    return isValid;
}

function validateExpiryDate(field) {
    const value = field.value.trim();
    const isValid = validationPatterns.expiryDate.test(value) && isFutureDate(value);
    
    if (!isValid) {
        showError(field, 'Please enter a valid expiry date (MM/YY)');
    } else {
        showValid(field);
    }
    
    return isValid;
}

function validateCVV(field) {
    const value = field.value.trim();
    const isValid = validationPatterns.cvv.test(value);
    
    if (!isValid) {
        showError(field, 'Please enter a valid CVV');
    } else {
        showValid(field);
    }
    
    return isValid;
}

// Luhn algorithm for card validation
function luhnCheck(cardNumber) {
    let sum = 0;
    let isEven = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber.charAt(i));
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

// Check if expiry date is in the future
function isFutureDate(expiryDate) {
    const [month, year] = expiryDate.split('/').map(Number);
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;
    
    if (year < currentYear) return false;
    if (year === currentYear && month < currentMonth) return false;
    
    return true;
}

// UI helper functions
function showError(field, message) {
    field.classList.add('error');
    field.classList.remove('valid');
    const errorElement = document.getElementById(field.id + 'Error');
    errorElement.textContent = message;
}

function showValid(field) {
    field.classList.remove('error');
    field.classList.add('valid');
    const errorElement = document.getElementById(field.id + 'Error');
    errorElement.textContent = '';
}

function clearError(field) {
    field.classList.remove('error');
    const errorElement = document.getElementById(field.id + 'Error');
    errorElement.textContent = '';
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate all fields
    const fields = [
        { id: 'fullName', validator: validateRequired },
        { id: 'email', validator: validateEmail },
        { id: 'phone', validator: validatePhone },
        { id: 'address', validator: validateRequired },
        { id: 'city', validator: validateRequired },
        { id: 'state', validator: validateRequired },
        { id: 'zipCode', validator: validateZipCode },
        { id: 'cardNumber', validator: validateCardNumber },
        { id: 'expiryDate', validator: validateExpiryDate },
        { id: 'cvv', validator: validateCVV },
        { id: 'cardName', validator: validateRequired }
    ];

    let isValid = true;
    
    fields.forEach(field => {
        const element = document.getElementById(field.id);
        if (!field.validator(element)) {
            isValid = false;
        }
    });

    // Validate terms checkbox
    const termsCheckbox = document.getElementById('terms');
    if (!termsCheckbox.checked) {
        showError(termsCheckbox, 'You must agree to the terms and conditions');
        isValid = false;
    } else {
        clearError(termsCheckbox);
    }

    if (isValid) {
        // Show success modal
        successModal.classList.remove('hidden');
        
        // In a real application, you would send the form data to a server here
        console.log('Form submitted successfully!');
        console.log('Order total:', order.finalTotal);
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', init);