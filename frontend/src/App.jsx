import { useEffect } from 'react';
import {
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { useStore } from './store';
import CartDrawer from './components/CartDrawer';
import ChatWidget from './components/ChatWidget';
import { Loading } from './components/bits';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Auth from './pages/Auth';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Account from './pages/Account';
import Dashboard from './pages/seller/Dashboard';
import SellerProducts from './pages/seller/Products';
import SellerOrders from './pages/seller/Orders';

function Only({ role }) {
  const { user, ready } = useStore();
  const location = useLocation();
  if (!ready)
    return (
      <div className="container page">
        <Loading />
      </div>
    );
  if (!user)
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  if (user.roles !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}

function Header() {
  const { user, isBuyer, isSeller, count, setCartOpen, logout } = useStore();
  const { pathname } = useLocation();
  const link = (to, label) => (
    <Link to={to} aria-current={pathname === to ? 'page' : undefined}>
      {label}
    </Link>
  );
  return (
    <header className="top">
      <div className="container top-row">
        <Link to="/" className="brand">
          TradeMint
        </Link>
        <nav aria-label="Main">
          {link('/shop', 'Shop')}
          {isBuyer && link('/orders', 'Orders')}
          {isBuyer && link('/account', 'Account')}
          {isSeller && link('/seller', 'Dashboard')}
          {isSeller && link('/seller/products', 'Products')}
          {isSeller && link('/seller/orders', 'Orders')}
        </nav>
        <div className="top-actions">
          {isBuyer && (
            <Button
              label={count ? `Cart (${count})` : 'Cart'}
              onClick={() => setCartOpen(true)}
            />
          )}
          {user ? (
            <Button variant="ghost" label="Log out" onClick={logout} />
          ) : (
            link('/auth', 'Log in')
          )}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const { isBuyer } = useStore();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<Product />} />
          <Route path="/auth" element={<Auth />} />
          <Route element={<Only role="USER" />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
            <Route path="/account" element={<Account />} />
          </Route>
          <Route element={<Only role="SELLER" />}>
            <Route path="/seller" element={<Dashboard />} />
            <Route path="/seller/products" element={<SellerProducts />} />
            <Route path="/seller/orders" element={<SellerOrders />} />
          </Route>
          <Route
            path="*"
            element={
              <div className="container page">
                <EmptyState
                  title="That page does not exist"
                  actions={<Link to="/shop">Go to the shop</Link>}
                />
              </div>
            }
          />
        </Routes>
      </main>
      {!pathname.startsWith('/seller') && (
        <footer className="foot">
          <div className="container">
            <p className="foot-mast">TradeMint</p>
            <p>
              <Link to="/shop">Shop</Link>{' '}
              <Link to="/auth?role=seller">Sell with us</Link>
            </p>
          </div>
        </footer>
      )}
      {isBuyer && <CartDrawer />}
      {isBuyer && <ChatWidget />}
    </>
  );
}
