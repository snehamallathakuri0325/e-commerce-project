
import React, {
  createContext,
  useState,
  useContext,
  useCallback,
  useRef,
  useEffect
} from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalQuantity, setTotalQuantity] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState(null);

  const isFetchingRef = useRef(false);
  const initialFetchDoneRef = useRef(false);

  const checkAuthStatus = useCallback(async () => {
    try {
      const response = await axios.get('/auth/me', {
        withCredentials: true,
        timeout: 5000
      });
      return !!response.data?.user;
    } catch (error) {
      if (error.response?.status === 401) return false;
      console.error('Auth check error:', error);
      return false;
    }
  }, []);

  // Calculate cart totals
  const calculateTotals = useCallback((cartItems) => {
    if (!cartItems || cartItems.length === 0) {
      setTotalQuantity(0);
      setTotalPrice(0);
      setTotalItems(0);
      return;
    }

    const quantity = cartItems.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0
    );

    const price = cartItems.reduce((sum, item) => {
      const productPrice = Number(
        item.product?.price ?? item.price ?? 0
      );
      return sum + productPrice * (Number(item.quantity) || 0);
    }, 0);

    setTotalQuantity(quantity);
    setTotalPrice(price);
    setTotalItems(cartItems.length);
  }, []);

  // Fetch cart
  const fetchCart = useCallback(async (force = false) => {
    if (isFetchingRef.current && !force) return;

    isFetchingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get('/cart', {
        withCredentials: true,
        timeout: 10000
      });

      const cartData = response.data.data || response.data;
      const cartItems = cartData?.items || cartData?.cart?.items || [];

      setItems(cartItems);
      calculateTotals(cartItems);
      initialFetchDoneRef.current = true;

    } catch (error) {
      if (error.response?.status === 401) {
        setItems([]);
        calculateTotals([]);
      } else {
        setError(error.response?.data?.message || 'Failed to fetch cart');
        console.error('Fetch cart error:', error);
      }
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [calculateTotals]);

  // Add product to cart
  const addToCart = useCallback(async (product) => {
    if (
      !product?._id ||
      product?.price == null ||
      !product?.name ||
      Number(product.price) <= 0
    ) {
      toast.error('Invalid product information');
      return { success: false, error: 'Invalid product information' };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        '/cart/add',
        {
          productId: product._id,
          price: Number(product.price),
          name: product.name,
          image: product.image || '',
          quantity: 1
        },
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      const cartData = response.data.data || response.data;

      const cartItems = cartData?.items || cartData?.cart?.items;

      if (cartItems) {
        setItems(cartItems);
        calculateTotals(cartItems);
      } else {
        await fetchCart(true);
      }

      toast.success('Added to cart!');
      return { success: true, data: response.data };

    } catch (error) {
      console.error('Add to cart error:', error);

      const errorMsg =
        error.response?.data?.message || 'Failed to add to cart';

      setError(errorMsg);
      toast.error(errorMsg);

      return { success: false, error: errorMsg };

    } finally {
      setLoading(false);
    }
  }, [calculateTotals, fetchCart]);

  // Remove from cart
  const removeFromCart = useCallback(async (productId) => {
    if (!productId) {
      toast.error('Invalid product ID');
      return { success: false };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.delete(`/cart/remove/${productId}`, {
        withCredentials: true,
        timeout: 10000
      });

      const cartData = response.data.data || response.data;
      const cartItems = cartData?.items || cartData?.cart?.items || [];

      setItems(cartItems);
      calculateTotals(cartItems);

      toast.success('Item removed from cart');
      return { success: true, data: cartData };

    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Failed to remove item';

      setError(errorMsg);
      toast.error(errorMsg);
      return { success: false, error: errorMsg };

    } finally {
      setLoading(false);
    }
  }, [calculateTotals]);

  // Update quantity
  const updateQuantity = useCallback(async (productId, quantity) => {
    if (!productId) {
      toast.error('Invalid product ID');
      return { success: false };
    }

    if (quantity < 1) {
      return removeFromCart(productId);
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.put(
        '/cart/update',
        { productId, quantity },
        { withCredentials: true, timeout: 10000 }
      );

      const cartData = response.data.data || response.data;
      const cartItems = cartData?.items || cartData?.cart?.items;

      if (cartItems) {
        setItems(cartItems);
        calculateTotals(cartItems);
        toast.success('Quantity updated');
        return { success: true, data: cartData };
      }

      await fetchCart(true);
      return { success: true };

    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Failed to update quantity';

      setError(errorMsg);
      toast.error(errorMsg);
      return { success: false, error: errorMsg };

    } finally {
      setLoading(false);
    }
  }, [calculateTotals, removeFromCart, fetchCart]);

  // Clear cart
  const clearCart = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await axios.delete('/cart/clear', {
        withCredentials: true,
        timeout: 10000
      });

      setItems([]);
      calculateTotals([]);
      toast.success('Cart cleared');

      return { success: true };

    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Failed to clear cart';

      setError(errorMsg);
      toast.error(errorMsg);
      return { success: false, error: errorMsg };

    } finally {
      setLoading(false);
    }
  }, [calculateTotals]);

  // Check if product is in cart
  const isInCart = useCallback((productId) => {
    if (!productId || !items.length) return false;

    return items.some(item => {
      const itemProductId = item.product?._id || item.product;
      return String(itemProductId) === String(productId);
    });
  }, [items]);

  // Get item quantity
  const getItemQuantity = useCallback((productId) => {
    if (!productId || !items.length) return 0;

    const item = items.find(item => {
      const itemProductId = item.product?._id || item.product;
      return String(itemProductId) === String(productId);
    });

    return item ? item.quantity : 0;
  }, [items]);

  // Fetch cart on mount
  useEffect(() => {
    fetchCart(true);
  }, [fetchCart]);

  const value = {
    items,
    totalItems,
    totalQuantity,
    totalPrice,
    loading,
    error,
    isCartOpen,
    user,
    setUser,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleCart: () => setIsCartOpen(prev => !prev),
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    getItemCount: () => totalQuantity,
    isInCart,
    getItemQuantity,
    setItems,
    calculateTotals,
    checkAuthStatus
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
