import { Link } from 'react-router-dom';
import styles from './RestaurantCard.module.css';

function RestaurantCard({ restaurant }) {
  // Conversão de segurança para garantir que é um número
  const deliveryFee = Number(restaurant.deliveryFee);

  return (
    <Link to={`/restaurante/${restaurant.id}`} className={styles.cardLink}>
      <div className={styles.card}>
        <img src={restaurant.image} alt={restaurant.name} className={styles.cardImage} />
        <div className={styles.cardContent}>
          <h3 className={styles.cardTitle}>{restaurant.name}</h3>
          <div className={styles.cardInfo}>
            <span>⭐ {restaurant.rating}</span>
            <span>•</span>
            <span>{restaurant.cuisine}</span>
          </div>
          <div className={styles.cardDelivery}>
            <span>{restaurant.deliveryTime}</span>
            <span>•</span>
            {/* CORREÇÃO: Usar a variável convertida deliveryFee */}
            <span>R$ {isNaN(deliveryFee) ? '0.00' : deliveryFee.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default RestaurantCard;