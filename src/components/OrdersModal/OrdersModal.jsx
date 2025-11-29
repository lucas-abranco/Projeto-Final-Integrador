import React from 'react';
import styles from './OrdersModal.module.css';

// Função auxiliar para traduzir o status
const translateStatus = (status) => {
  const map = {
    'OPEN': 'Aberto',
    'PENDING': 'Pendente',
    'IN_ROUTE': 'Em rota',
    'DELIVERED': 'Entregue',
    'CANCELED': 'Cancelado'
  };
  return map[status] || status;
};

// Função auxiliar para definir a cor do status
const getStatusClass = (status) => {
  if (['OPEN', 'PENDING'].includes(status)) return styles.pending;
  if (status === 'IN_ROUTE') return styles.inProgress;
  if (status === 'DELIVERED') return styles.delivered;
  return '';
};

function OrderCard({ order }) {
  const storeName = order.store?.name || order.restaurant || 'Loja Parceira';
  const total = Number(order.total || order.finalTotal || 0).toFixed(2);
  const items = order.items || [];

  return (
    <div className={styles.orderCard}>
      <div className={styles.cardHeader}>
        <h4>{storeName}</h4>
        <span className={`${getStatusClass(order.status)}`}>
          {translateStatus(order.status)}
        </span>
      </div>
      <div className={styles.cardBody}>
        {items.length > 0 ? (
          items.map((item, index) => (
            <div key={index} className={styles.orderItem}>
              
              {/* --- INÍCIO DA ALTERAÇÃO PARA IMAGEM --- */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* Verifica se existe imagem. Se sim, mostra. Se não, quadrado cinza. */}
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} 
                  />
                ) : (
                  <div style={{ width: '40px', height: '40px', background: '#eee', borderRadius: '4px' }}></div>
                )}
                
                {/* Nome e Quantidade */}
                <span>{item.quantity}x {item.name}</span>
              </div>
              {/* --- FIM DA ALTERAÇÃO --- */}

              <span>R$ {item.price ? Number(item.price).toFixed(2) : '-'}</span>
            </div>
          ))
        ) : (
          <p className={styles.noItems}>Detalhes dos itens não disponíveis.</p>
        )}
      </div>
      <div className={styles.cardFooter}>
        <span>{order.date ? new Date(order.date).toLocaleDateString() : 'Data rec.'}</span>
        <strong>Total: R$ {total}</strong>
      </div>
    </div>
  );
}

function OrdersModal({ isOpen, onClose, orders }) {
  if (!isOpen) return null;

  const activeStatuses = ['OPEN', 'PENDING', 'IN_ROUTE', 'Em andamento', 'Aberto'];
  const historyStatuses = ['DELIVERED', 'COMPLETED', 'CANCELED', 'Entregue', 'Finalizado'];

  const currentOrders = orders.filter(o => activeStatuses.includes(o.status));
  const pastOrders = orders.filter(o => historyStatuses.includes(o.status));

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Meus Pedidos</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>
        <div className={styles.content}>
          <section>
            <h3>Em andamento</h3>
            {currentOrders.length > 0 ? (
              currentOrders.map(order => <OrderCard key={order.id} order={order} />)
            ) : (
              <p>Nenhum pedido em andamento.</p>
            )}
          </section>
          <section>
            <h3>Histórico</h3>
            {pastOrders.length > 0 ? (
              pastOrders.map(order => <OrderCard key={order.id} order={order} />)
            ) : (
              <p>Nenhum pedido anterior.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default OrdersModal;