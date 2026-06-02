import React, { useState, useEffect } from 'react';
import { BrowserRouter, Route, Link } from 'react-router-dom';
import './App.css';
import HomeScreen from './screens/HomeScreen';
import ProductScreen from './screens/ProductScreen';
import CartScreen from './screens/CartScreen';
import SigninScreen from './screens/SigninScreen';
import { useSelector } from 'react-redux';
import RegisterScreen from './screens/RegisterScreen';
import ProductsScreen from './screens/ProductsScreen';
import ShippingScreen from './screens/ShippingScreen';
import PaymentScreen from './screens/PaymentScreen';
import PlaceOrderScreen from './screens/PlaceOrderScreen';
import OrderScreen from './screens/OrderScreen';
import ProfileScreen from './screens/ProfileScreen';
import OrdersScreen from './screens/OrdersScreen';

function App() {
  const userSignin = useSelector((state) => state.userSignin);
  const { userInfo } = userSignin;

  const [showWageModal, setShowWageModal] = useState(false);
  const [wageInput, setWageInput] = useState('');
  const [hourlyWage, setHourlyWage] = useState(() => {
    return parseFloat(localStorage.getItem('hourlyWage')) || null;
  });

  const [thinkingCart, setThinkingCart] = useState(() => {
    return JSON.parse(localStorage.getItem('thinkingCart') || '[]');
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setThinkingCart(JSON.parse(localStorage.getItem('thinkingCart') || '[]'));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const saveWage = () => {
    const w = parseFloat(wageInput);
    if (!isNaN(w) && w > 0) {
      localStorage.setItem('hourlyWage', w);
      setHourlyWage(w);
      setShowWageModal(false);
      setWageInput('');
    }
  };

  const openMenu = () => {
    document.querySelector('.sidebar').classList.add('open');
  };
  const closeMenu = () => {
    document.querySelector('.sidebar').classList.remove('open');
  };
  return (
    <BrowserRouter>
      <div className="grid-container">
        <header className="header">
          <div className="brand">
            <button onClick={openMenu}>&#9776;</button>
            <Link to="/" className="shopverse-logo">ShopVerse</Link>
          </div>
          <div className="header-links">
            <Link to="/cart">
              Cart
              {thinkingCart.length > 0 && (
                <span className="thinking-badge" title="Thinking Cart items waiting">
                  {' '}💭{thinkingCart.length}
                </span>
              )}
            </Link>
            <span
              className="wage-link"
              onClick={() => setShowWageModal(true)}
              title={hourlyWage ? `Wage: $${hourlyWage}/hr` : 'Set your hourly wage'}
            >
              {hourlyWage ? `⏱ $${hourlyWage}/hr` : '⏱ Set Wage'}
            </span>
            {userInfo ? (
              <Link to="/profile">{userInfo.name}</Link>
            ) : (
              <Link to="/signin">Sign In</Link>
            )}
            {userInfo && userInfo.isAdmin && (
              <div className="dropdown">
                <a href="#">Admin</a>
                <ul className="dropdown-content">
                  <li>
                    <Link to="/orders">Orders</Link>
                    <Link to="/products">Products</Link>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </header>
        <aside className="sidebar">
          <h3>Shopping Categories</h3>
          <button className="sidebar-close-button" onClick={closeMenu}>
            x
          </button>
          <ul className="categories">
            <li><Link to="/category/Shirts">Shirts</Link></li>
            <li><Link to="/category/Pants">Pants</Link></li>
            <li><Link to="/category/Jackets">Jackets</Link></li>
            <li><Link to="/category/Hoodies">Hoodies</Link></li>
            <li><Link to="/category/Accessories">Accessories</Link></li>
          </ul>
        </aside>
        <main className="main">
          <div className="content">
            <Route path="/orders" component={OrdersScreen} />
            <Route path="/profile" component={ProfileScreen} />
            <Route path="/order/:id" component={OrderScreen} />
            <Route path="/products" component={ProductsScreen} />
            <Route path="/shipping" component={ShippingScreen} />
            <Route path="/payment" component={PaymentScreen} />
            <Route path="/placeorder" component={PlaceOrderScreen} />
            <Route path="/signin" component={SigninScreen} />
            <Route path="/register" component={RegisterScreen} />
            <Route path="/product/:id" component={ProductScreen} />
            <Route path="/cart/:id?" component={CartScreen} />
            <Route path="/category/:id" component={HomeScreen} />
            <Route path="/" exact={true} component={HomeScreen} />
          </div>
        </main>
        <footer className="footer">ShopVerse - All rights reserved.</footer>
      </div>

      {showWageModal && (
        <div className="modal-overlay" onClick={() => setShowWageModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>⏱ Set Your Hourly Wage</h3>
            <p>We'll show how many hours of work each product costs you.</p>
            <input
              type="number"
              placeholder="e.g. 15"
              value={wageInput}
              onChange={(e) => setWageInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveWage()}
              autoFocus
            />
            <div className="modal-actions">
              <button className="button primary" onClick={saveWage}>Save</button>
              <button className="button secondary" onClick={() => setShowWageModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
