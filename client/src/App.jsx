import './App.css'
import { useEffect, useRef } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import Navbar from './component/Navbar'
import Footer from './component/Footer'
import ProtectedRoute from './component/ProtectedRoute'
import Home from './pages/Home'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import VerifyEmail from './pages/VerifyEmail'
import ProductDetails from './pages/ProductDetails'
import PaymentSuccess from './pages/PaymentSuccess'
import AdminDashboard from './pages/AdminDashboard'
import AddProduct from './pages/AddProduct'
import AdminProductManage from './pages/AdminProductManage'
import Orders from './pages/Orders'
import Contact from './pages/Contact'
import SiteInfoPage from './pages/SiteInfoPage'
import { fetchCurrentUser, logout } from './redux/slices/authSlice'
import { clearCart, setCartItems } from './redux/slices/cartSlice'
import API, { getPayload, setUnauthorizedHandler } from './services/api'
import { useToast } from './context/ToastContext'

const privacySections = [
  {
    title: 'What We Collect',
    body: 'We collect the details needed to support your account, fulfill orders, and improve the shopping experience, including contact information, order data, and support messages.'
  },
  {
    title: 'How We Use It',
    body: 'Your information helps us process payments, coordinate delivery, respond to support requests, and keep your account and order history available.'
  },
  {
    title: 'Your Choices',
    body: 'You can contact our team any time to request updates to your personal information or ask questions about how your data is handled.'
  }
]

const cookieSections = [
  {
    title: 'Why Cookies Matter',
    body: 'Cookies help the store remember your session, keep your cart available, and maintain a smoother browsing experience as you move between pages.'
  },
  {
    title: 'What They Support',
    body: 'We use cookies and similar storage for login state, cart persistence, and basic site preferences that make the WonderStore experience easier to use.'
  },
  {
    title: 'Managing Preferences',
    body: 'You can clear stored cookies and local browser data at any time from your browser settings, though some convenience features may reset afterward.'
  }
]

const supportSections = [
  {
    title: 'Order Help',
    body: 'If you need help tracking an order, updating delivery details, or understanding your checkout status, our support team can assist.'
  },
  {
    title: 'Account Support',
    body: 'We can help with login issues, password resets, and other account-related questions so you can get back into your WonderStore account quickly.'
  },
  {
    title: 'Technical Issues',
    body: 'If something on the site is not working as expected, send a clear description of what happened and what you were trying to do.'
  }
]

const termsSections = [
  {
    title: 'Using the Store',
    body: 'By using WonderStore, you agree to provide accurate account and checkout details and to use the site only for lawful shopping activity.'
  },
  {
    title: 'Orders and Availability',
    body: 'Product availability, pricing, and delivery timing may change. We work to keep listings accurate, but final fulfillment depends on live stock and payment confirmation.'
  },
  {
    title: 'Support and Updates',
    body: 'We may update store policies, features, or workflows over time. Continued use of WonderStore means you accept the latest published terms.'
  }
]

const getDisplayName = user => user?.username || user?.name || user?.email || 'there'

function App() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const hasSyncedCart = useRef(false)
  const { token, isAuthenticated, user, role } = useSelector(state => state.auth)
  const { cartItems } = useSelector(state => state.cart)
  const isAdmin = role === 'admin' || Boolean(user?.isAdmin)

  useEffect(() => {
    if (token) {
      dispatch(fetchCurrentUser())
    }
  }, [dispatch, token])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      dispatch(logout())
      dispatch(clearCart())
      navigate('/login', {
        replace: true,
        state: {
          sessionExpired: true,
        },
      })
    })

    return () => {
      setUnauthorizedHandler(null)
    }
  }, [dispatch, navigate])

  useEffect(() => {
    if (hasSyncedCart.current || !cartItems.length || !token) {
      return
    }

    const syncCartWithInventory = async () => {
      try {
        const response = await API.get('/products')
        const products = getPayload(response)
        const productMap = new Map((Array.isArray(products) ? products : []).map(product => [product._id, product]))
        const nextCartItems = []
        let removedCount = 0
        let adjustedCount = 0

        for (const item of cartItems) {
          const latestProduct = productMap.get(item._id)
          const availableStock = Math.max(0, Number(latestProduct?.countInStock ?? 0))

          if (!latestProduct || availableStock <= 0) {
            removedCount += item.quantity
            continue
          }

          const nextQuantity = Math.min(Math.max(1, Number(item.quantity) || 1), availableStock)

          if (nextQuantity !== item.quantity) {
            adjustedCount += 1
          }

          nextCartItems.push({
            ...item,
            ...latestProduct,
            quantity: nextQuantity
          })
        }

        const currentSnapshot = JSON.stringify(cartItems)
        const nextSnapshot = JSON.stringify(nextCartItems)

        if (currentSnapshot !== nextSnapshot) {
          dispatch(setCartItems(nextCartItems))
        }

        if (removedCount) {
          addToast(`${removedCount} cart item${removedCount === 1 ? '' : 's'} were removed because they are no longer available.`, 'error')
        }

        if (adjustedCount) {
          addToast(`${adjustedCount} cart item${adjustedCount === 1 ? '' : 's'} were updated to match current stock.`, 'info')
        }
      } catch {
        // Leave the saved cart in place if the catalog cannot be reached.
      } finally {
        hasSyncedCart.current = true
      }
    }

    syncCartWithInventory()
  }, [addToast, cartItems, dispatch, token])

  return (
    <div className="app-shell">
      <Navbar />
      {isAuthenticated && user ? (
        <div className="welcome-strip">
          <p>
            Welcome, <strong>{getDisplayName(user)}</strong>
            {isAdmin ? ' | Admin account' : ' | Happy shopping'}
          </p>
        </div>
      ) : null}
      <main className="page-shell">
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route
            path="/products/:id"
            element={
              <ProtectedRoute>
                <ProductDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payment-success"
            element={
              <ProtectedRoute>
                <PaymentSuccess />
              </ProtectedRoute>
            }
          />
          <Route path="/privacy" element={<SiteInfoPage eyebrow="Privacy" title="Privacy policy" intro="We care about how your information is handled across WonderStore." sections={privacySections} />} />
          <Route path="/cookies" element={<SiteInfoPage eyebrow="Cookies" title="Cookie policy" intro="Here is how cookies and browser storage support your shopping experience." sections={cookieSections} />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/support" element={<SiteInfoPage eyebrow="Support" title="Support center" intro="Find help for orders, accounts, and technical questions." sections={supportSections} />} />
          <Route path="/terms" element={<SiteInfoPage eyebrow="Terms" title="Terms and conditions" intro="These terms explain how WonderStore should be used and what to expect from the service." sections={termsSections} />} />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-product"
            element={
              <ProtectedRoute requiredRole="admin">
                <AddProduct />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products/:id"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminProductManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App


