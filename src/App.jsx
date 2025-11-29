import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';

import Header from './components/Header/Header.jsx';
import FloatingCart from './components/FloatingCart/FloatingCart.jsx'; 
import OrdersModal from './components/OrdersModal/OrdersModal.jsx';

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
  const { isLoggedIn, userType, token } = useAuth();
  const navigate = useNavigate();
  
  const [notification, setNotification] = useState('');
  const [orders, setOrders] = useState([]); 
  const [isOrdersModalOpen, setOrdersModalOpen] = useState(false);
  const [activeDelivery, setActiveDelivery] = useState(null); // Estado da entrega atual

  const fetchOrders = async () => {
    if (!token) return;
    
    try {
      if (userType === 'client') {
        // Cliente: Busca histórico
        const response = await fetch(`${API_URL}/orders`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (response.ok) {
          const data = await response.json();
          setOrders(Array.isArray(data) ? data : []);
        }
      } 
      else if (userType === 'driver') {
        // Motorista: Busca disponíveis E ativa
        
        // 1. Disponíveis
        const resAvailable = await fetch(`${API_URL}/orders/available`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (resAvailable.ok) {
          const available = await resAvailable.json();
          setOrders(Array.isArray(available) ? available : []);
        }

        // 2. Ativa (CORREÇÃO: Busca a entrega que acabei de aceitar)
        const resActive = await fetch(`${API_URL}/orders/driver/active`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (resActive.ok) {
          const active = await resActive.json();
          // Se o backend retornar objeto vazio ou null, define como null
          setActiveDelivery((active && active.id) ? active : null);
        }
      }
    } catch (error) {
      console.error("Erro fetchOrders:", error);
    }
  };

  useEffect(() => {
    if (isLoggedIn) fetchOrders();
    // Opcional: Polling a cada 5s para atualizar a lista
    const interval = setInterval(() => { if (isLoggedIn) fetchOrders(); }, 5000);
    return () => clearInterval(interval);
  }, [isLoggedIn, token, userType]);

  const handleConfirmOrder = async (orderData) => {
    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(orderData)
      });
      if (!response.ok) throw new Error('Falha ao criar pedido');
      await fetchOrders();
      navigate('/pedido-confirmado');
    } catch (error) {
      console.error(error);
      alert('Erro ao processar o pedido.');
    }
  };

  const handleAcceptRoute = async (orderId) => {
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/accept`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Erro ao aceitar rota');
      
      // Atualiza imediatamente para forçar a troca de tela
      await fetchOrders(); 
    } catch (error) {
      console.error(error);
    }
  };

  const handleCompleteDelivery = async (orderId) => {
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/complete`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Erro ao finalizar entrega');
      
      setActiveDelivery(null); // Limpa a entrega localmente
      await fetchOrders(); // Atualiza a lista
    } catch (error) {
      console.error(error);
    }
  };

  // Lógica para decidir qual tela mostrar na Home
  const renderHome = () => {
      if (isLoggedIn && userType === 'driver') {
          // Se tiver entrega ativa, mostra a tela de Rota
          if (activeDelivery) {
            // Mock de endereço de coleta se não vier do banco
            const deliveryWithPickup = { 
                ...activeDelivery, 
                pickupAddress: activeDelivery.storeId ? 'Loja Parceira (Centro)' : 'Endereço não informado' 
            };
            return <CurrentDeliveryPage delivery={deliveryWithPickup} onCompleteDelivery={handleCompleteDelivery} />;
          }
          // Se não, mostra a lista
          return <DriverDashboardPage orders={orders} onAcceptRoute={handleAcceptRoute} />;
      }
      return <HomePage />;
  };

  return (
    <CartProvider isLoggedIn={isLoggedIn} setNotification={setNotification}>
      <div className={styles.appWrapper}>
        <Header onToggleOrders={() => setOrdersModalOpen(true)} />
        <FloatingCart />
        <OrdersModal isOpen={isOrdersModalOpen} onClose={() => setOrdersModalOpen(false)} orders={orders} />
        
        <Routes>
          <Route path="/" element={renderHome()} />
          <Route path="/login" element={<LoginPage setNotification={setNotification} notification={notification} />} />
          <Route path="/login-entregador" element={<LoginDriverPage />} />
          <Route path="/cadastro" element={<SignupPage />} />
          <Route path="/cadastro-entregador" element={<SignupDriverPage />} />
          <Route path="/restaurantes" element={<RestaurantListPage />} />
          <Route path="/restaurantes/:category" element={<RestaurantListPage />} />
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