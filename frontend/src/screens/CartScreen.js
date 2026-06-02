import React, { useEffect, useState } from 'react';
import { addToCart, removeFromCart } from '../actions/cartActions';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

// ── Regret Predictor Logic ────────────────────────────────────────────────────
function analyzeRegret(cartItems) {
  if (cartItems.length === 0) return null;
  const reasons = [];
  let riskScore = 0;

  const avgPrice = cartItems.reduce((a, c) => a + c.price, 0) / cartItems.length;

  cartItems.forEach((item) => {
    // Rule 1: Low rating
    if (item.rating && item.rating < 3.8) {
      riskScore += 20;
      reasons.push(`"${item.name}" has a low rating (${item.rating}★)`);
    }
    // Rule 2: Price significantly above cart average
    if (item.price > avgPrice * 1.5 && cartItems.length > 1) {
      riskScore += 25;
      reasons.push(`"${item.name}" is much pricier than your other items`);
    }
    // Rule 3: Low stock urgency pressure
    if (item.countInStock && item.countInStock <= 3) {
      riskScore += 15;
      reasons.push(`"${item.name}" shows low stock — that pressure is a sales trick`);
    }
  });

  // Rule 4: Multiple items from same category
  const categories = cartItems.map((i) => i.category).filter(Boolean);
  const categoryCounts = categories.reduce((acc, c) => { acc[c] = (acc[c] || 0) + 1; return acc; }, {});
  Object.entries(categoryCounts).forEach(([cat, count]) => {
    if (count >= 2) {
      riskScore += 20;
      reasons.push(`You have ${count} items in "${cat}" — do you need all of them?`);
    }
  });

  riskScore = Math.min(riskScore, 95);
  const level = riskScore >= 60 ? 'high' : riskScore >= 30 ? 'medium' : 'low';
  return { riskScore, reasons, level };
}

function CartScreen(props) {
  const cart = useSelector(state => state.cart);
  const { cartItems } = cart;

  const productId = props.match.params.id;
  const qty = props.location.search ? Number(props.location.search.split("=")[1]) : 1;
  const dispatch = useDispatch();

  const [thinkingCart, setThinkingCart] = useState(
    () => JSON.parse(localStorage.getItem('thinkingCart') || '[]')
  );
  const [hourlyWage] = useState(() => parseFloat(localStorage.getItem('hourlyWage')) || null);

  const removeFromCartHandler = (productId) => {
    dispatch(removeFromCart(productId));
  };

  const moveThinkingToCart = (item) => {
    const updated = thinkingCart.filter(x => x._id !== item._id);
    localStorage.setItem('thinkingCart', JSON.stringify(updated));
    setThinkingCart(updated);
    props.history.push('/cart/' + item._id + '?qty=' + item.qty);
  };

  const removeFromThinkingCart = (id) => {
    const updated = thinkingCart.filter(x => x._id !== id);
    localStorage.setItem('thinkingCart', JSON.stringify(updated));
    setThinkingCart(updated);
  };

  useEffect(() => {
    if (productId) {
      dispatch(addToCart(productId, qty));
    }
  }, []);

  const checkoutHandler = () => {
    props.history.push("/signin?redirect=shipping");
  };

  const regret = analyzeRegret(cartItems);
  const totalPrice = cartItems.reduce((a, c) => a + c.price * c.qty, 0);

  return (
    <div>
      <div className="cart">
        <div className="cart-list">
          <ul className="cart-list-container">
            <li>
              <h3>Shopping Cart</h3>
              <div>Price</div>
            </li>
            {cartItems.length === 0 ? (
              <div>Cart is empty. <Link to="/">Shop now</Link></div>
            ) : (
              cartItems.map(item =>
                <li key={item.product}>
                  <div className="cart-image">
                    <img src={item.image} alt="product" />
                  </div>
                  <div className="cart-name">
                    <div>
                      <Link to={"/product/" + item.product}>{item.name}</Link>
                    </div>
                    <div>
                      Qty:
                      <select value={item.qty} onChange={(e) => dispatch(addToCart(item.product, e.target.value))}>
                        {[...Array(item.countInStock).keys()].map(x =>
                          <option key={x + 1} value={x + 1}>{x + 1}</option>
                        )}
                      </select>
                      <button type="button" className="button" onClick={() => removeFromCartHandler(item.product)}>
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="cart-price">
                    ${item.price}
                    {hourlyWage && (
                      <div className="hours-of-work">{(item.price / hourlyWage).toFixed(1)} hrs</div>
                    )}
                  </div>
                </li>
              )
            )}
          </ul>
        </div>

        <div className="cart-action">
          <h3>
            Subtotal ({cartItems.reduce((a, c) => a + c.qty, 0)} items):
            ${totalPrice.toFixed(2)}
            {hourlyWage && (
              <div className="hours-of-work">= {(totalPrice / hourlyWage).toFixed(1)} hours of your work</div>
            )}
          </h3>
          <button onClick={checkoutHandler} className="button primary full-width" disabled={cartItems.length === 0}>
            Proceed to Checkout
          </button>
        </div>
      </div>

      {/* ── Regret Predictor ─────────────────────────────────────────────── */}
      {cartItems.length > 0 && regret && regret.reasons.length > 0 && (
        <div className={`regret-box regret-${regret.level}`}>
          <div className="regret-header">
            <span className="regret-icon">
              {regret.level === 'high' ? '🚨' : regret.level === 'medium' ? '⚠️' : '✅'}
            </span>
            <span className="regret-title">Regret Predictor</span>
            <span className="regret-score">{regret.riskScore}% regret risk</span>
          </div>
          <div className="regret-bar-wrap">
            <div className="regret-bar" style={{ width: regret.riskScore + '%' }} />
          </div>
          <ul className="regret-reasons">
            {regret.reasons.map((r, i) => <li key={i}>• {r}</li>)}
          </ul>
          {regret.level === 'high' && (
            <p className="regret-advice">Consider sleeping on this purchase before checking out.</p>
          )}
        </div>
      )}

      {/* ── Thinking Cart ─────────────────────────────────────────────────── */}
      {thinkingCart.length > 0 && (
        <div className="thinking-cart-box">
          <h3>💭 Thinking Cart</h3>
          <p className="thinking-cart-sub">Items you decided to think about before buying.</p>
          <ul className="thinking-cart-list">
            {thinkingCart.map(item => {
              const minsElapsed = Math.floor((Date.now() - item.addedAt) / 60000);
              const minsLeft = Math.max(0, item.cooldownMins - minsElapsed);
              const ready = minsLeft === 0;
              return (
                <li key={item._id} className="thinking-cart-item">
                  <img src={item.image} alt={item.name} />
                  <div className="thinking-cart-info">
                    <div className="thinking-cart-name">{item.name}</div>
                    <div className="thinking-cart-price">${item.price}</div>
                    {ready ? (
                      <span className="thinking-ready">✅ Cooldown done — ready to add!</span>
                    ) : (
                      <span className="thinking-timer">⏳ {minsLeft} min left to think</span>
                    )}
                  </div>
                  <div className="thinking-cart-actions">
                    <button
                      className={`button ${ready ? 'primary' : 'secondary'}`}
                      onClick={() => moveThinkingToCart(item)}
                    >
                      {ready ? 'Add to Cart' : 'Add Anyway'}
                    </button>
                    <button className="button" onClick={() => removeFromThinkingCart(item._id)}>
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default CartScreen;