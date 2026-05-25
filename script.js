// Variables globales
let cart = [];
let cartCount = 0;
let cartTotal = 0;
let currentUser = null;

// Productos disponibles
const products = {
    1: { name: "Hamburguesa con filete de pollo", price: 14500 },
    2: { name: "Alitas de pollo", price: 15900 },
    3: { name: "Pollo Asado", price: 22500 },
    4: { name: "Carne de Punta Anca", price: 24900 }
};

// Inicializar eventos cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    // Funciones para abrir modales
    document.getElementById('menuBtn').addEventListener('click', function() {
        document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
    });
    
    document.getElementById('infoBtn').addEventListener('click', function() {
        document.getElementById('infoModal').style.display = 'flex';
    });
    
    document.getElementById('loginBtn').addEventListener('click', function() {
        document.getElementById('loginModal').style.display = 'flex';
    });
    
    // Manejar el envío del formulario de registro
    document.getElementById('loginForm').addEventListener('submit', registerUser);
    
    // Inicializar carrito
    updateCart();
});

// Función para registrar usuario (usando AJAX)
function registerUser(event) {
    event.preventDefault();
    
    const nombre = document.getElementById('nombre').value;
    const email = document.getElementById('email').value;
    const telefono = document.getElementById('telefono').value;
    const direccion = document.getElementById('direccion').value;
    
    // Crear FormData
    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('email', email);
    formData.append('telefono', telefono);
    formData.append('direccion', direccion);
    
    // Mostrar loading
    const submitBtn = document.querySelector('#loginForm button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Registrando...';
    submitBtn.disabled = true;
    
    // Enviar datos al servidor
    fetch('guardar.php', {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error en la respuesta del servidor');
        }
        return response.text();
    })
    .then(data => {
        showNotification(data);
        
        // Si el registro fue exitoso, guardar datos del usuario
        if (data.includes("Listo")) {
            currentUser = {
                nombre: nombre,
                email: email,
                telefono: telefono,
                direccion: direccion
            };
            
            // Actualizar texto del botón de login
            document.getElementById('loginBtn').textContent = currentUser.nombre.split(' ')[0];
            
            closeModal('loginModal');
            
            // Limpiar el formulario
            document.getElementById('loginForm').reset();
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al conectar con el servidor');
    })
    .finally(() => {
        // Restaurar botón
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

// Función para cerrar modales
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Función para agregar al carrito
function addToCart(productId) {
    const product = products[productId];
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    
    updateCart();
    showNotification(`${product.name} agregado al carrito`);
}

// Función para pedir directamente
function orderNow(productId) {
    addToCart(productId);
    openCart();
}

// Función para abrir el carrito
function openCart() {
    updateCartDisplay();
    document.getElementById('cartModal').style.display = 'flex';
}

// Función para actualizar el carrito
function updateCart() {
    cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    document.getElementById('cartCount').textContent = cartCount;
    document.getElementById('cartTotal').textContent = `$${cartTotal.toLocaleString()}`;
    document.getElementById('paymentTotal').textContent = `$${cartTotal.toLocaleString()}`;
}

// Función para actualizar la visualización del carrito
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; padding: 2rem;">Tu carrito está vacío</p>';
        return;
    }
    
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${(item.price * item.quantity).toLocaleString()}</div>
            </div>
            <div class="cart-item-actions">
                <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">-</button>
                <span class="cart-item-quantity">${item.quantity}</span>
                <button class="quantity-btn" onclick="increaseQuantity(${item.id})">+</button>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Eliminar</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
}

// Funciones para manejar la cantidad en el carrito
function increaseQuantity(productId) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += 1;
        updateCart();
        updateCartDisplay();
    }
}

function decreaseQuantity(productId) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        if (item.quantity > 1) {
            item.quantity -= 1;
        } else {
            removeFromCart(productId);
            return;
        }
        updateCart();
        updateCartDisplay();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    updateCartDisplay();
}

// Función para abrir el modal de pago
function openPaymentModal() {
    if (cart.length === 0) {
        showNotification('Tu carrito está vacío');
        return;
    }
    
    // Si el usuario ya está registrado, prellenar los datos
    if (currentUser) {
        document.getElementById('customerName').value = currentUser.nombre;
        document.getElementById('customerPhone').value = currentUser.telefono;
        document.getElementById('deliveryAddress').value = currentUser.direccion;
    }
    
    closeModal('cartModal');
    document.getElementById('paymentModal').style.display = 'flex';
}

// Función para procesar el pago
function processPayment() {
    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    const address = document.getElementById('deliveryAddress').value;
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
    
    if (!name || !phone || !address) {
        showNotification('Por favor completa todos los campos obligatorios');
        return;
    }
    
    if (!paymentMethod) {
        showNotification('Por favor selecciona un método de pago');
        return;
    }
    
    // Simular envío de pedido
    showNotification(`¡Pedido confirmado! Total: $${cartTotal.toLocaleString()}. Te contactaremos pronto.`);
    
    // Limpiar carrito
    cart = [];
    updateCart();
    closeModal('paymentModal');
}

// Función para abrir WhatsApp
function openWhatsApp() {
    const message = "Hola, me interesa hacer un pedido en Chicken Friday";
    window.open(`https://wa.me/573208787531?text=${encodeURIComponent(message)}`, '_blank');
}

// Función para mostrar notificaciones
function showNotification(message) {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = 'message success';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 10000;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-width: 300px;
        background-color: #d4edda;
        color: #155724;
        border: 1px solid #c3e6cb;
    `;
    
    document.body.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Cerrar modales al hacer clic fuera de ellos
window.onclick = function(event) {
    const modals = document.getElementsByClassName('modal');
    for (let modal of modals) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }
}