import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
// IMPORTANTE: Mantivemos o AuthProvider no main.jsx, então não precisamos dele aqui para o teste básico.
import { useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';

// --- CORREÇÃO CRÍTICA DOS IMPORTS ---
// Verifique se as pastas no seu computador começam com letra MAIÚSCULA
import Header from './components/header/Header.jsx'; // Pasta 'Header', não 'header'
import FloatingCart from './components/FloatingCart/FloatingCart.jsx'; 
import OrdersModal from './components/OrdersModal/OrdersModal.jsx';

// Páginas
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import LoginDriverPage from './pages/LoginDriverPage';
import SignupPage from './pages/SignupPage';
import SignupDriverPage from './pages/SignupDriverPage';
import DriverDashboardPage from './pages/DriverDashboardPage';
import CurrentDeliveryPage from './pages/CurrentDeliveryPage';
import RestaurantListPage from './pages/RestaurantListPage';
import RestaurantPage from './pages/RestaurantPage';
import PharmacyPage from './pages/PharmacyPage';
import PetShopPage from './pages/PetShopPage';
import CheckoutPage from './pages/CheckoutPage';
import ProfilePage from './pages/ProfilePage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';

import styles from './App.module.css';

const API_URL = 'http://localhost:3000';

function App() {
  const { isLoggedIn, userType, user, token } = useAuth();
  
  const [notification, setNotification] = useState('');
  const [orders, setOrders] = useState([]); 
  const [isOrdersModalOpen, setOrdersModalOpen] = useState(false);

  // --- BUSCA DE PEDIDOS BLINDADA ---
  const fetchOrders = async () => {
    if (!token) return;
    
    let url = userType === 'client' ? `${API_URL}/orders` : `${API_URL}/orders/available`;
    if (!userType) return;

    try {
      const response = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
      if (!response.ok) throw new Error('Erro ao buscar');
      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro fetchOrders:", error);
      setOrders([]);
    }
  };

  useEffect(() => {
    if (isLoggedIn) fetchOrders();
  }, [isLoggedIn, token]);

  // Funções vazias para evitar erro de referência se não usadas agora
  const handleConfirmOrder = async (d) => { console.log('Pedido', d); };
  const handleAcceptRoute = async (id) => { console.log('Aceitar', id); };
  const handleCompleteDelivery = async (id) => { console.log('Completar', id); };

  // Renderização condicional simplificada
  const renderHome = () => {
      if (isLoggedIn && userType === 'driver') {
          return <DriverDashboardPage orders={orders} onAcceptRoute={handleAcceptRoute} />;
      }
      return <HomePage />;
  };

  return (
    <CartProvider isLoggedIn={isLoggedIn} setNotification={setNotification}>
      <div className={styles.appWrapper}>
        {/* Se o Header falhar, comente a linha abaixo para testar */}
        <Header onToggleOrders={() => setOrdersModalOpen(true)} />
        
        <FloatingCart />
        
        {/* Passamos 'orders' garantido como array */}
        <OrdersModal 
          isOpen={isOrdersModalOpen} 
          onClose={() => setOrdersModalOpen(false)} 
          orders={orders} 
        />
        
        <Routes>
          <Route path="/" element={renderHome()} />
          <Route path="/login" element={<LoginPage setNotification={setNotification} notification={notification} />} />
          <Route path="/login-entregador" element={<LoginDriverPage />} />
          <Route path="/cadastro" element={<SignupPage />} />
          <Route path="/cadastro-entregador" element={<SignupDriverPage />} />
          <Route path="/restaurantes" element={<RestaurantListPage />} />
          <Route path="/restaurante/:restaurantId" element={<RestaurantPage />} />
          <Route path="/farmacia/:pharmacyId" element={<PharmacyPage />} />
          <Route path="/petshop/:petShopId" element={<PetShopPage />} />
          <Route path="/finalizar-pedido" element={<CheckoutPage onConfirmOrder={handleConfirmOrder} />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/pedido-confirmado" element={<OrderConfirmationPage />} />
        </Routes>
      </div>
    </CartProvider>
  );
}

export default App;