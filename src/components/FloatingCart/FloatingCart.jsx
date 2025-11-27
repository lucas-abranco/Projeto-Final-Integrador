import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../../contexts/CartContext';
import styles from './FloatingCart.module.css';

function FloatingCart() {
  const { 
    isCartOpen, 
    cartItems, 
    removeFromCart, 
    toggleCart, 
    itemCount, 
    subtotal,
    isLoggedIn,
    setNotification // Usaremos para avisar o usuário
  } = useContext(CartContext);
  
  const navigate = useNavigate();

  const handleCheckout = () => {
    // --- VALIDAÇÃO NOVA: Carrinho Vazio ---
    if (cartItems.length === 0) {
      setNotification('Seu carrinho está vazio! Adicione itens antes de finalizar.');
      return; // Para a execução aqui, não deixa navegar
    }
    // -------------------------------------

    toggleCart(); // Fecha o carrinho
    
    if (isLoggedIn) {
      navigate('/finalizar-pedido');
    } else {
      setNotification('Você precisa estar logado para finalizar o pedido.');
      navigate('/login');
    }
  };

  if (!isCartOpen) {
    return itemCount > 0 ? (
      <button onClick={toggleCart} className={styles.floatingButton}>
        🛒 Carrinho ({itemCount})
      </button>
    ) : null;
  }
  
  return (
    <div className={styles.overlay} onClick={toggleCart}>
      <div className={styles.cartModal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>O seu Carrinho</h2>
          <button onClick={toggleCart} className={styles.closeButton}>×</button>
        </div>
        <div className={styles.itemList}>
          {cartItems.length === 0 ? (
            <p>O seu carrinho está vazio.</p>
          ) : (
            cartItems.map(item => (
              <div key={item.id} className={styles.item}>
                <div className={styles.itemDetails}>
                  <span className={styles.itemName}>{item.quantity}x {item.name}</span>
                  <span>R$ {(parseFloat(item.price.replace(',', '.')) * item.quantity).toFixed(2)}</span>
                </div>
                <button onClick={() => removeFromCart(item.id)} className={styles.removeButton}>Remover</button>
              </div>
            ))
          )}
        </div>
        <div className={styles.footer}>
          <div className={styles.total}>
            <span>Subtotal</span>
            <span>R$ {subtotal}</span>
          </div>
          {/* O botão agora está protegido pela validação */}
          <button onClick={handleCheckout} className={styles.checkoutButton}>Finalizar Compra</button>
        </div>
      </div>
    </div>
  );
}

export default FloatingCart;