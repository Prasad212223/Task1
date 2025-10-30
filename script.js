// Product data for pricing and configuration
const productData = {
    1: {
        price: 10.00,
        originalPrice: 24.00,
        discount: "10% Off",
        units: 1,
        items: 1
    },
    2: {
        price: 18.00,
        originalPrice: 24.00,
        discount: "20% Off",
        units: 2,
        items: 2
    },
    3: {
        price: 24.00,
        originalPrice: 24.00,
        discount: "30% Off",
        units: 3,
        items: 3
    }
};

const productBoxes = document.querySelectorAll('.product-box');
const radioButtons = document.querySelectorAll('input[name="product"]');
const totalElement = document.querySelector('.total');
const addToCartBtn = document.querySelector('.add-to-cart-btn');

document.addEventListener('DOMContentLoaded', function() {
    initializeProductBoxes();
    setupEventListeners();
    updateTotalPrice();
    
    const defaultBox = document.querySelector('.product-box[data-units="2"]');
    if (defaultBox) {
        expandBox(defaultBox);
    }
});

function initializeProductBoxes() {
    productBoxes.forEach(box => {
        const details = box.querySelector('.product-details');
        if (!box.classList.contains('most-popular')) {
            details.style.maxHeight = '0';
            details.style.padding = '0 20px';
            details.classList.remove('expanded');
        }
    });
}

function setupEventListeners() {
    radioButtons.forEach(radio => {
        radio.addEventListener('change', handleProductSelection);
    });
    
    productBoxes.forEach(box => {
        const header = box.querySelector('.product-header');
        header.addEventListener('click', function(e) {
            if (e.target.type !== 'radio') {
                const radio = box.querySelector('input[type="radio"]');
                radio.checked = true;
                handleProductSelection.call(radio);
            }
        });
    });
    
    const selects = document.querySelectorAll('.size-select, .color-select');
    selects.forEach(select => {
        select.addEventListener('change', handleOptionChange);
    });
    
    addToCartBtn.addEventListener('click', handleAddToCart);
    
    productBoxes.forEach(box => {
        const header = box.querySelector('.product-header');
        header.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const radio = box.querySelector('input[type="radio"]');
                radio.checked = true;
                handleProductSelection.call(radio);
            }
        });
    });
}

function handleProductSelection() {
    const selectedValue = this.value;
    const selectedBox = document.querySelector(`.product-box[data-units="${selectedValue}"]`);
    
    productBoxes.forEach(box => {
        if (box !== selectedBox) {
            collapseBox(box);
        }
    });
    
    if (selectedBox) {
        expandBox(selectedBox);
    }
    
    updateTotalPrice();
    
    addSelectionFeedback(selectedBox);
}

function expandBox(box) {
    const details = box.querySelector('.product-details');
    
    box.classList.add('expanding');
    box.classList.remove('collapsing');
    
    details.style.maxHeight = '300px';
    details.style.padding = '20px';
    details.classList.add('expanded');
    
    setTimeout(() => {
        box.classList.remove('expanding');
    }, 400);
}

function collapseBox(box) {
    const details = box.querySelector('.product-details');
    
    box.classList.add('collapsing');
    box.classList.remove('expanding');
    
    details.style.maxHeight = '0';
    details.style.padding = '0 20px';
    details.classList.remove('expanded');
    
    setTimeout(() => {
        box.classList.remove('collapsing');
    }, 400);
}

function updateTotalPrice() {
    const selectedRadio = document.querySelector('input[name="product"]:checked');
    if (selectedRadio) {
        const selectedValue = selectedRadio.value;
        const product = productData[selectedValue];
        totalElement.textContent = `Total : $${product.price.toFixed(2)} USD`;
    }
}

function handleOptionChange() {
    const box = this.closest('.product-box');
    const units = box.dataset.units;
    
    this.style.borderColor = '#ff6b9d';
    setTimeout(() => {
        this.style.borderColor = '#d1d1d1';
    }, 300);
    
    console.log(`Product ${units} - ${this.className}: ${this.value}`);
}

function addSelectionFeedback(box) {
    box.style.transform = 'scale(1.02)';
    setTimeout(() => {
        box.style.transform = 'scale(1)';
    }, 200);
}

function handleAddToCart() {
    const selectedRadio = document.querySelector('input[name="product"]:checked');
    
    if (!selectedRadio) {
        alert('Please select a product option first.');
        return;
    }
    
    const selectedValue = selectedRadio.value;
    const product = productData[selectedValue];
    const selectedBox = document.querySelector(`.product-box[data-units="${selectedValue}"]`);
    
    const selections = {
        units: product.units,
        price: product.price,
        items: []
    };
    
    if (selectedBox) {
        const optionRows = selectedBox.querySelectorAll('.option-row');
        optionRows.forEach((row, index) => {
            const sizeSelect = row.querySelector('.size-select');
            const colorSelect = row.querySelector('.color-select');
            
            if (sizeSelect && colorSelect) {
                selections.items.push({
                    item: index + 1,
                    size: sizeSelect.value,
                    color: colorSelect.value || 'Not selected'
                });
            }
        });
    }
    
    if (selectedValue !== '1') {
        const unselectedColors = selections.items.filter(item => item.color === 'Not selected' || item.color === '');
        if (unselectedColors.length > 0) {
            alert('Please select colors for all items before adding to cart.');
            return;
        }
    }
    
    addToCartBtn.style.transform = 'scale(0.95)';
    addToCartBtn.textContent = 'Adding...';
    
    setTimeout(() => {
        addToCartBtn.style.transform = 'scale(1)';
        addToCartBtn.innerHTML = '<span class="plus-icon">✓</span>Added to Cart';
        
        setTimeout(() => {
            addToCartBtn.innerHTML = '<span class="plus-icon">+</span>Add to Cart';
        }, 2000);
        
        console.log('Added to cart:', selections);
        
        showSuccessMessage(selections);
    }, 500);
}

function showSuccessMessage(selections) {
    const message = `Successfully added ${selections.units} unit(s) to cart for $${selections.price.toFixed(2)}!`;
    
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
        font-weight: 600;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;
    successDiv.textContent = message;
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.style.opacity = '1';
        successDiv.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        successDiv.style.opacity = '0';
        successDiv.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(successDiv);
        }, 300);
    }, 3000);
}

function formatCurrency(amount) {
    return `$${amount.toFixed(2)} USD`;
}

function smoothScrollToElement(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}

let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        const expandedBoxes = document.querySelectorAll('.product-details.expanded');
        expandedBoxes.forEach(details => {
            details.style.maxHeight = 'auto';
            const height = details.scrollHeight;
            details.style.maxHeight = height + 'px';
        });
    }, 250);
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && (e.target.classList.contains('size-select') || e.target.classList.contains('color-select'))) {
        e.preventDefault();
    }
});
