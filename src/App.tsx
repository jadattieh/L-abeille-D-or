/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu as MenuIcon,
  ShoppingBag,
  History,
  Truck,
  Mail,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Coffee,
  Clock,
  Plus,
  Minus,
  MapPin,
  Calendar,
  User,
  X,
  ArrowRight,
  QrCode,
  Gift,
  Search,
  Check,
  Send,
  Sparkles,
  Phone,
  Bookmark,
  Code,
  Lock as LockIcon,
  LogOut
} from 'lucide-react';
import Markdown from 'react-markdown';
import { PRODUCTS, BOUTIQUES, PAIR_PRODUCTS } from './data';
import { Product, Boutique, CartItem, ActiveScreen } from './types';

export default function App() {
  // Navigation & Screen States
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  
  // Interaction/UI States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Custom interactive modal states
  const [bookingBoutique, setBookingBoutique] = useState<Boutique | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingName, setBookingName] = useState('');
  const [bookingDate, setBookingDate] = useState('2026-05-26');
  const [bookingTime, setBookingTime] = useState('16:00');
  const [bookingPeople, setBookingPeople] = useState('2');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Heritage full modal
  const [isHeritageModalOpen, setIsHeritageModalOpen] = useState(false);

  // Cart & Orders State
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Details screen quantity state (dynamic state initialized for selected product)
  const [detailQty, setDetailQty] = useState(1);
  const [detailOption, setDetailOption] = useState('Standard Box');
  const [selectedPairs, setSelectedPairs] = useState<string[]>([]);

  // Interactive Loyalty Member 3D Card States
  const [loyaltyCoords, setLoyaltyCoords] = useState({ x: 0, y: 0 });
  const [isLoyaltyHovered, setIsLoyaltyHovered] = useState(false);

  // Checkout Schedule Form
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [deliveryScheduleDate, setDeliveryScheduleDate] = useState('25-05-2026');
  const [deliveryScheduleTime, setDeliveryScheduleTime] = useState('As soon as possible');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderCompletedModal, setOrderCompletedModal] = useState(false);
  const [lastOrderDetails, setLastOrderDetails] = useState<{ id: string; total: number } | null>(null);

  // API Sandbox & AI Assistant States
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'assistant', text: string}[]>([
    {
      role: 'assistant',
      text: "Marhaban! I am your virtual confectionery concierge. Ask me anything about our Lebanese specialties, ingredients, allergens, or boutique locations!"
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [apiEndpoint, setApiEndpoint] = useState<'chat' | 'menu' | 'boutiques'>('chat');
  const [apiResponseJson, setApiResponseJson] = useState<any>(null);
  const [isApiLoading, setIsApiLoading] = useState(false);

  // Owner Dashboard States
  const [ownerOrders, setOwnerOrders] = useState<any[]>([]);
  const [isOwnerOrdersLoading, setIsOwnerOrdersLoading] = useState(false);
  const [ownerOrdersError, setOwnerOrdersError] = useState<string | null>(null);
  const [selectedFilterStatus, setSelectedFilterStatus] = useState<string>('All');

  // User Authentication States
  const [currentUser, setCurrentUser] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('abeille_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'customer' | 'owner'>('customer');

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<any | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);

  const handleLogin = async (name: string, email: string) => {
    const normEmail = email.trim().toLowerCase();
    const isOwner = normEmail === 'owner@gmail.com';
    let userObj: { name: string; email: string; role: 'owner' | 'customer' } | null = null;

    if (authMode === 'owner') {
      if (!isOwner) {
        setAuthError("Unauthorized email for Boutique Owner dashboard. Email must be owner@gmail.com");
        return;
      }
      
      try {
        const response = await fetch('/api/auth/owner-verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: normEmail, password: authPassword })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          setAuthError(errData.error || "Invalid secure owner credentials.");
          return;
        }

        userObj = {
          name: "Boutique Owner",
          email: normEmail,
          role: 'owner'
        };
      } catch (err) {
        setAuthError("Owner verification failed. Secure connection cannot be confirmed.");
        return;
      }
    } else {
      // Customer Mode
      if (isOwner) {
        setAuthError("This email is registered as the Boutique Owner. Please use the 'Boutique Owner (Admin)' tab to log in.");
        return;
      }
      if (!authPassword || authPassword.length < 3) {
        setAuthError("Please specify a login password (at least 3 characters).");
        return;
      }

      try {
        const endpoint = isSigningUp ? '/api/auth/customer-register' : '/api/auth/customer-login';
        const bodyContent = { name: name.trim(), email: normEmail, password: authPassword };

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bodyContent)
        });

        const resData = await response.json().catch(() => ({}));

        if (!response.ok) {
          setAuthError(resData.error || "Authentication failed. Please verify your credentials.");
          return;
        }

        userObj = {
          name: resData.user.name,
          email: resData.user.email,
          role: 'customer'
        };
      } catch (err) {
        setAuthError("Connection to authentication server failed. Please try again.");
        return;
      }
    }

    if (userObj) {
      setCurrentUser(userObj);
      localStorage.setItem('abeille_auth_user', JSON.stringify(userObj));
      setAuthError(null);
      setAuthPassword('');
      setAuthEmail('');
      setAuthName('');
      setIsAuthModalOpen(false);
      
      if (userObj.role === 'owner') {
        setActiveScreen('owner');
      } else if (pendingAction) {
        if (pendingAction.type === 'view-product') {
          setSelectedProductId(pendingAction.id);
          setDetailQty(1);
          setSelectedPairs([]);
          setActiveScreen('detail');
          setIsDrawerOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (pendingAction.type === 'book') {
          setBookingBoutique(pendingAction.boutique || BOUTIQUES[0]);
          setIsBookingModalOpen(true);
        } else if (pendingAction.type === 'add-to-cart') {
          addToCartFromDetail(pendingAction.product, pendingAction.quantity, pendingAction.option, pendingAction.pairs);
        }
        setPendingAction(null);
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('abeille_auth_user');
    setDeliveryAddress('');
    setDeliveryPhone('');
    setActiveScreen('home');
  };

  // Quick navigation to product detail Helper
  const navigateToProduct = (productId: string) => {
    setSelectedProductId(productId);
    setDetailQty(1);
    setSelectedPairs([]);
    setActiveScreen('detail');
    setIsDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBooking = (boutique?: any) => {
    if (!currentUser) {
      setPendingAction({ type: 'book', boutique });
      setIsAuthModalOpen(true);
      return;
    }
    setBookingBoutique(boutique || BOUTIQUES[0]);
    setIsBookingModalOpen(true);
  };

  // Switch tabs Helper
  const changeScreen = (screen: ActiveScreen) => {
    setActiveScreen(screen);
    setIsDrawerOpen(false);
    setIsCartOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart calculation helpers
  const cartItemCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }, [cart]);

  const deliveryFee = cart.length > 0 ? 50000 : 0;
  const cartTotal = cartSubtotal + deliveryFee;

  // Cart Manipulation functions
  const updateCartQty = (productId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const addToCartFromDetail = (
    product: Product, 
    quantity: number = detailQty, 
    option: string = detailOption, 
    pairs: string[] = selectedPairs
  ) => {
    if (!currentUser) {
      setPendingAction({
        type: 'add-to-cart',
        product,
        quantity,
        option,
        pairs
      });
      setIsAuthModalOpen(true);
      return;
    }

    // Add primary product
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity: quantity, selectedOption: option }];
    });

    // Add suggested paired beverages if selected
    pairs.forEach(pairId => {
      const pair = PAIR_PRODUCTS.find(p => p.id === pairId);
      if (pair) {
        // Find if pair fits into existing dummy products or adapt to similar shape
        const pairDummyProduct: Product = {
          id: pair.id,
          name: pair.name,
          subtitle: "Delicious beverage accompaniment",
          description: "Tastes heavenly with fresh warm pastries.",
          price: pair.price,
          imageUrl: pair.imageUrl,
          category: 'all'
        };
        setCart(prev => {
          const existing = prev.find(item => item.product.id === pairDummyProduct.id);
          if (existing) {
            return prev.map(item => 
              item.product.id === pairDummyProduct.id 
                ? { ...item, quantity: item.quantity + 1 }
                : item
            );
          }
          return [...prev, { product: pairDummyProduct, quantity: 1, selectedOption: 'Individual serving' }];
        });
      }
    });

    // Reset details selection & open checkout drawer for luxurious tactile feedback!
    setSelectedPairs([]);
    setIsCartOpen(true);
  };

  // Submit delivery order via real Server REST API
  const handleScheduleDelivery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (cart.length === 0) return;

    setIsCheckingOut(true);
    
    try {
      const orderPayload = {
        items: cart.map(item => ({
          id: item.product.id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
          selectedOption: item.selectedOption || 'Standard Box',
          imageUrl: item.product.imageUrl
        })),
        deliveryAddress: deliveryAddress || 'Boutique Pickup',
        deliveryPhone: deliveryPhone || '+961 XX XXX XXX',
        scheduleDate: deliveryScheduleDate,
        scheduleTime: deliveryScheduleTime,
        total: cartTotal,
        userEmail: currentUser ? currentUser.email : 'guest@abeilledor.com'
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      if (!response.ok) {
        throw new Error(`Failed to place order. status: ${response.status}`);
      }

      const placedOrder = await response.json();
      setLastOrderDetails({
        id: placedOrder.id,
        total: placedOrder.total
      });
      setCart([]); // Reset cart
      setOrderCompletedModal(true);
      setIsCartOpen(false);
      
      // Auto-update orders if fetched before
      fetchOwnerOrders();
    } catch (err: any) {
      console.error("Error submitting order to backend:", err);
    } finally {
      setIsCheckingOut(false);
    }
  };

  // Fetch all orders on the server for the Store Owner View
  const fetchOwnerOrders = async () => {
    setIsOwnerOrdersLoading(true);
    setOwnerOrdersError(null);
    try {
      const response = await fetch('/api/orders');
      if (!response.ok) {
        throw new Error(`Failed to fetch orders. Status: ${response.status}`);
      }
      const data = await response.json();
      setOwnerOrders(data);
    } catch (err: any) {
      console.error("Error syncing owner orders:", err);
      setOwnerOrdersError(err.message || "Failed to establish database piping.");
    } finally {
      setIsOwnerOrdersLoading(false);
    }
  };

  // Update order status on the server
  const handleUpdateOrderStatus = async (orderId: string, nextStatus: 'Received' | 'Preparing' | 'Out for Delivery' | 'Completed') => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });

      if (!response.ok) {
        throw new Error("Failed to process status change on server.");
      }

      const updated = await response.json();
      // Instantly refresh matching row state
      setOwnerOrders(prev => prev.map(o => o.id === orderId ? updated : o));
    } catch (err: any) {
      console.error("Error updating status:", err);
    }
  };

  // Trigger delete confirmation
  const handleDeleteOrder = (orderId: string) => {
    setDeletingOrderId(orderId);
  };

  // Perform actual suppression on server
  const confirmDeleteOrder = async () => {
    if (!deletingOrderId) return;
    try {
      const response = await fetch(`/api/orders/${deletingOrderId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error("Failed to delete order from server.");
      }

      // Remove from client-side array
      setOwnerOrders(prev => prev.filter(o => o.id !== deletingOrderId));
    } catch (err: any) {
      console.error("Error deleting order:", err);
    } finally {
      setDeletingOrderId(null);
    }
  };

  // Auto-sync owner and customer orders when screens are open
  useEffect(() => {
    if (activeScreen === 'owner' || activeScreen === 'profile') {
      fetchOwnerOrders();
    }
  }, [activeScreen, currentUser]);

  // Background polling to keep orders in sync in real-time
  useEffect(() => {
    let interval: any = null;
    if (activeScreen === 'owner' || activeScreen === 'profile') {
      interval = setInterval(() => {
        fetchOwnerOrders();
      }, 8000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [activeScreen]);

  // Consultation slot scheduler
  const handleBookConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setIsBookingModalOpen(false);
      setBookingName('');
    }, 2500);
  };

  // Send chat message to the backend Live AI Assistant (POST /api/chat)
  const handleSendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg }),
      });

      if (!response.ok) {
        throw new Error(`API server responded with status: ${response.status}`);
      }

      const data = await response.json();
      setChatMessages(prev => [...prev, { role: 'assistant', text: data.text || "No response text received from the AI Assistant." }]);
    } catch (err: any) {
      console.error("Chat API error:", err);
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        text: `Error connecting to virtual concierge: ${err.message || 'Server did not respond correctly. Make sure API is running.'}` 
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Test Restful endpoints inside interactive Sandbox
  const handleTestEndpoint = async (endpoint: 'chat' | 'menu' | 'boutiques') => {
    setIsApiLoading(true);
    setApiResponseJson(null);

    try {
      let response;
      if (endpoint === 'menu') {
        response = await fetch('/api/menu');
      } else if (endpoint === 'boutiques') {
        response = await fetch('/api/boutiques');
      } else {
        response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: "What traditional boxes do you have?" }),
        });
      }

      if (!response.ok) {
        throw new Error(`Endpoint simulation returned status: ${response.status}`);
      }

      const data = await response.json();
      setApiResponseJson(data);
    } catch (err: any) {
      setApiResponseJson({ error: err.message || "Failed to make sandbox fetch call" });
    } finally {
      setIsApiLoading(false);
    }
  };

  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return PRODUCTS[0];
    return PRODUCTS.find(p => p.id === selectedProductId) || PRODUCTS[0];
  }, [selectedProductId]);

  // Menu item search/filter logic
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);


  return (
    <div className="bg-[#131313] text-[#e5e2e1] min-h-screen relative font-sans antialiased overflow-x-hidden selection:bg-primary selection:text-background pb-20 md:pb-0">
      
      {/* 1. Header / TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-45 flex justify-between items-center px-4 md:px-16 py-4 bg-[#131313]/90 backdrop-blur-md shadow-lg border-b border-outline-variant/30 h-16 transition-all duration-300">
        <div className="flex items-center gap-4">
          <button 
            id="drawer-trigger-btn"
            className="p-2 hover:bg-surface-low transition-colors rounded-full text-primary active:scale-95 cursor-pointer"
            onClick={() => setIsDrawerOpen(true)}
          >
            <MenuIcon className="w-6 h-6" />
          </button>
          
          {/* Logo brand */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => changeScreen('home')}>
            <span className="font-display text-lg md:text-xl font-bold text-primary tracking-wide">
              L'abeille D'or
            </span>
          </div>
        </div>

        {/* Desktop Category Navigation */}
        <nav className="hidden md:flex items-center gap-10">
          <button 
            className={`font-sans text-sm tracking-widest uppercase transition-colors hover:text-primary ${activeScreen === 'home' ? 'text-primary font-bold' : 'text-[#d1c5b4]'}`}
            onClick={() => changeScreen('home')}
          >
            Home
          </button>
          <button 
            className={`font-sans text-sm tracking-widest uppercase transition-colors hover:text-primary ${activeScreen === 'menu' ? 'text-primary font-bold' : 'text-[#d1c5b4]'}`}
            onClick={() => changeScreen('menu')}
          >
            Menu
          </button>
          <button 
            className={`font-sans text-sm tracking-widest uppercase transition-colors hover:text-primary ${activeScreen === 'locations' ? 'text-primary font-bold' : 'text-[#d1c5b4]'}`}
            onClick={() => changeScreen('locations')}
          >
            Locations
          </button>
          <button 
            className={`font-sans text-sm tracking-widest uppercase transition-colors hover:text-primary flex items-center gap-1.5 ${activeScreen === 'profile' ? 'text-primary font-bold' : 'text-[#d1c5b4]'}`}
            onClick={() => changeScreen('profile')}
          >
            <User className="w-3.5 h-3.5 text-primary" />
            {currentUser ? 'My Profile' : 'Sign In'}
          </button>
          {currentUser?.role === 'owner' && (
            <button 
              className={`font-sans text-sm tracking-widest uppercase transition-all hover:text-primary flex items-center gap-1.5 px-3 py-1 rounded bg-[#5b403c]/20 text-[#d1ada7] border border-[#5b403c]/35 hover:bg-[#5b403c]/40 ${activeScreen === 'owner' ? 'bg-primary text-[#412d00] font-bold border-transparent' : ''}`}
              onClick={() => changeScreen('owner')}
            >
              <History className="w-3.5 h-3.5" />
              Owner Summary
            </button>
          )}
          {currentUser && (
            <button 
              className="font-sans text-xs tracking-widest uppercase text-red-400 hover:text-red-300 transition-colors flex items-center gap-1.5 bg-red-400/5 hover:bg-red-400/10 border border-red-400/20 px-2 py-1 rounded cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut className="w-3 h-3 text-red-400" />
              Logout
            </button>
          )}
        </nav>

        {/* Dynamic Shopping Bag button with badge */}
        <div className="flex items-center gap-2">
          <button 
            id="shopping-cart-toggle-btn"
            className="p-2 hover:bg-surface-low transition-all rounded-full relative text-primary active:scale-90 cursor-pointer"
            onClick={() => {
              if (!currentUser) {
                setIsAuthModalOpen(true);
              } else {
                setIsCartOpen(true);
              }
            }}
          >
            <ShoppingBag className="w-6 h-6" />
            {cartItemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-[#412d00] text-[10px] w-4.5 h-4.5 flex items-center justify-center rounded-full font-bold shadow-md transition-transform scale-100 font-sans">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* 2. Navigation Side Drawer Overlay */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-50 backdrop-blur-xs"
              onClick={() => setIsDrawerOpen(false)}
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-55 flex flex-col p-6 bg-[#1a1a19] shadow-2xl h-full w-80 border-r border-outline-variant/30"
            >
              {/* Header inside drawer */}
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-outline-variant/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center overflow-hidden border border-primary/20">
                    <img 
                      alt="L'abeille D'or Corporate Emblem" 
                      className="w-full h-full object-cover scaled-img"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDtEqyoxw8Bx4DMDeVpM9E2-MsrWd1ZhQ3zZbckkqDEn-9w3CT_yGdok8ssiYLm8yrP2AGsv1F4wY-xbofaOG5tnt-uQk8qhuOo-LFQb2xogFm-SjkAE3P2iWddWu7GKJSdRZtFwN-8yjabRdWyznSu2v9Oddvom1gd05rqAhiPgmLWeOxyAem9kB90GEOyLfz4jNbkxkqbLNgOcx5KTzM8gqhscwxC8ltwhKlZXWv1sb3JkOqE5earThTPoP5GvpNT4U2Tf5X0qF-d" 
                    />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-primary text-base">L'abeille D'or</h3>
                    <p className="text-[11px] text-[#d1c5b4] uppercase tracking-widest font-sans">Beirut, Lebanon</p>
                  </div>
                </div>
                <button 
                  className="p-1 hover:bg-neutral-800 transition-colors rounded-full"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  <X className="w-5 h-5 text-primary" />
                </button>
              </div>

              {/* Main navigation listings */}
              <nav className="flex flex-col space-y-1.5 flex-1">
                <button 
                  onClick={() => changeScreen('home')}
                  className={`flex items-center px-4 py-3 rounded-lg font-sans text-sm tracking-wider uppercase transition-colors text-left ${activeScreen === 'home' ? 'bg-secondary-container text-primary font-semibold' : 'text-[#d1c5b4] hover:bg-[#20201f]'}`}
                >
                  <History className="w-4 h-4 mr-4 text-primary" />
                  Our Heritage
                </button>
                <button 
                  onClick={() => {
                    setSelectedCategory('all');
                    changeScreen('menu');
                  }}
                  className={`flex items-center px-4 py-3 rounded-lg font-sans text-sm tracking-wider uppercase transition-colors text-left ${activeScreen === 'menu' && selectedCategory !== 'gifts' ? 'bg-secondary-container text-primary font-semibold' : 'text-[#d1c5b4] hover:bg-[#20201f]'}`}
                >
                  <Sparkles className="w-4 h-4 mr-4 text-primary" />
                  Signature Sweets
                </button>
                <button 
                  onClick={() => {
                    setSelectedCategory('gifts');
                    changeScreen('menu');
                  }}
                  className={`flex items-center px-4 py-3 rounded-lg font-sans text-sm tracking-wider uppercase transition-colors text-left ${activeScreen === 'menu' && selectedCategory === 'gifts' ? 'bg-secondary-container text-primary font-semibold' : 'text-[#d1c5b4] hover:bg-[#20201f]'}`}
                >
                  <Gift className="w-4 h-4 mr-4 text-primary" />
                  Luxury Gift Boxes
                </button>
                <button 
                  onClick={() => changeScreen('locations')}
                  className={`flex items-center px-4 py-3 rounded-lg font-sans text-sm tracking-wider uppercase transition-colors text-left ${activeScreen === 'locations' ? 'bg-secondary-container text-primary font-semibold' : 'text-[#d1c5b4] hover:bg-[#20201f]'}`}
                >
                  <MapPin className="w-4 h-4 mr-4 text-primary" />
                  Delivery &amp; Boutiques
                </button>
                <button 
                  onClick={() => changeScreen('profile')}
                  className={`flex items-center px-4 py-3 rounded-lg font-sans text-sm tracking-wider uppercase transition-colors text-left ${activeScreen === 'profile' ? 'bg-secondary-container text-primary font-semibold' : 'text-[#d1c5b4] hover:bg-[#20201f]'}`}
                >
                  <User className="w-4 h-4 mr-4 text-primary" />
                  {currentUser ? 'My Profile' : 'Sign In / Register'}
                </button>
                {currentUser?.role === 'owner' && (
                  <button 
                    onClick={() => changeScreen('owner')}
                    className={`flex items-center px-4 py-3 rounded-lg font-sans text-sm tracking-wider uppercase transition-colors text-left ${activeScreen === 'owner' ? 'bg-[#5b403c] text-primary font-semibold' : 'text-[#d1c5b4] hover:bg-[#20201f]'}`}
                  >
                    <History className="w-4 h-4 mr-4 text-primary" />
                    Owner Dashboard
                  </button>
                )}
                {currentUser && (
                  <button 
                    onClick={() => {
                      handleLogout();
                      setIsDrawerOpen(false);
                    }}
                    className="flex items-center px-4 py-3 rounded-lg font-sans text-xs tracking-wider uppercase transition-colors text-left text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 mr-4 text-red-500" />
                    Secure Logout
                  </button>
                )}
              </nav>

              {/* Legal information / Footer inside drawer */}
              <div className="pt-4 border-t border-outline-variant/30 text-center">
                <p className="text-[10px] text-[#9a8f80]">Est. 1951 in Beirut, Lebanon</p>
                <p className="text-[9px] text-[#9a8f80]/50 mt-1">© 2026 L'abeille D'or. All rights reserved.</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 3. Main Views router */}
      <main className="pt-16 pb-12 w-full">
        <AnimatePresence mode="wait">
          {/* A. HOME VIEW */}
          {activeScreen === 'home' && (
            <motion.div 
              key="home-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-20 pb-16"
            >
              {/* Hero segment */}
              <section className="relative h-[80vh] md:h-screen w-full overflow-hidden flex flex-col justify-end">
                {/* Background high fidelity pastry hero */}
                <div className="absolute inset-0 z-0">
                  <img 
                    alt="Warm Lebanese Chocolate Knefe pastry close up" 
                    className="absolute inset-0 w-full h-full object-cover brightness-45 scale-102 transition-transform duration-10000 hover:scale-105"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCdxXbzhqA_yRakiFVdofvopdn0nTlkeey5P1iimEtoImTlN20IsYU88SOC94dT9iAhayCv1_xeDWhZek4wyD9e21aER1tgbM61nkUNoix5hgxdMhkbw1l-CgIkP5a5z-R-YUsrxOWR4Cdf6hX_ofdhU_33hG1nKCUfDUwNZShgFLjSqjG_iSd3rL5sz6fdy7zNfaz-OeW6zJgl4iqM7E09ucIOT7iUJgG-uXj9MPU8dgZiZf8OFrCMVKcP1Gz8t6DhPcTwoPbg8iIb" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#131313] via-black/40 to-transparent" />
                </div>

                <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-16 pb-16 md:pb-32 space-y-4">
                  <motion.span 
                    initial={{ opacity: 0, letterSpacing: '0.1em' }}
                    animate={{ opacity: 1, letterSpacing: '0.22em' }}
                    transition={{ delay: 0.2, duration: 0.8 }}
                    className="font-sans text-xs md:text-sm font-semibold tracking-widest text-primary uppercase block"
                  >
                    Est. 1951
                  </motion.span>
                  <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    className="font-display text-4xl md:text-7xl font-bold text-white tracking-tight max-w-4xl leading-[1.1]"
                  >
                    The Golden Standard of Lebanese Pastries
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                    className="text-[#d1c5b4] text-sm md:text-lg max-w-xl font-light"
                  >
                    Handcrafting exquisite memories for generations. Discover rich Akkawi cheeses, toasted semolina crumbs, and molten Belgian dark chocolate.
                  </motion.p>
                  
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    className="flex flex-wrap gap-4 pt-4"
                  >
                    <button 
                      id="hero-order-now-btn"
                      onClick={() => changeScreen('menu')}
                      className="bg-primary text-[#412d00] hover:bg-[#f3cc83] px-8 py-4 rounded-lg font-sans font-semibold text-sm transition-all shadow-lg active:scale-95 cursor-pointer flex items-center gap-2"
                    >
                      Order Now
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button 
                      id="hero-explore-menu-btn"
                      onClick={() => changeScreen('menu')}
                      className="border border-primary text-primary hover:bg-primary/10 px-8 py-4 rounded-lg font-sans font-semibold text-sm transition-all active:scale-95 cursor-pointer"
                    >
                      Explore Menu
                    </button>
                  </motion.div>
                </div>
              </section>

              {/* Signature Sweets Section (Horizontal Scroll) */}
              <section className="max-w-7xl mx-auto px-6 md:px-16 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl md:text-4xl font-bold text-[#e5e2e1]">
                      Signature Sweets
                    </h3>
                    <p className="text-[#d1c5b4] text-xs md:text-sm">
                      Our most beloved masterpieces, baked fresh daily with Lebanese heritage.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      className="p-2.5 border border-outline-variant hover:bg-surface-low rounded-full transition-colors active:scale-90"
                      onClick={() => {
                        const slider = document.getElementById('sweets-horizontal-slider');
                        if (slider) slider.scrollBy({ left: -320, behavior: 'smooth' });
                      }}
                    >
                      <ChevronLeft className="w-5 h-5 text-primary" />
                    </button>
                    <button 
                      className="p-2.5 border border-outline-variant hover:bg-surface-low rounded-full transition-colors active:scale-90"
                      onClick={() => {
                        const slider = document.getElementById('sweets-horizontal-slider');
                        if (slider) slider.scrollBy({ left: 320, behavior: 'smooth' });
                      }}
                    >
                      <ChevronRight className="w-5 h-5 text-primary" />
                    </button>
                  </div>
                </div>

                {/* Sliding cards frame */}
                <div 
                  id="sweets-horizontal-slider"
                  className="flex overflow-x-auto gap-6 pb-6 pt-2 scrollbar-hide scroll-smooth snap-x snap-mandatory"
                >
                  {PRODUCTS.filter(p => !p.isChefSpecial).map((product) => (
                    <div 
                      key={product.id}
                      onClick={() => navigateToProduct(product.id)}
                      className="min-w-[280px] md:min-w-[340px] snap-start bg-[#1c1c1b] rounded-xl overflow-hidden border border-outline-variant/30 group cursor-pointer hover:border-primary/40 transition-all duration-300 shadow-md flex flex-col justify-between"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900">
                        <img 
                          alt={product.name} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          src={product.imageUrl} 
                        />
                        {product.tag && (
                          <div className="absolute top-4 right-4 bg-primary text-[#412d00] px-3 py-1 rounded-full text-[10px] font-sans font-bold tracking-wider uppercase shadow-md">
                            {product.tag}
                          </div>
                        )}
                      </div>
                      <div className="p-5 space-y-2 flex-grow flex flex-col justify-between">
                        <div>
                          <h4 className="font-display text-lg md:text-xl font-semibold text-[#e5e2e1] group-hover:text-primary transition-colors">
                            {product.name}
                          </h4>
                          <p className="text-[11px] text-[#9a8f80] min-h-[32px] line-clamp-2 mt-1">
                            {product.subtitle}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-outline-variant/35 mt-2">
                          <span className="font-sans text-xs text-primary font-bold tracking-wide">
                            LBP {product.price.toLocaleString()}
                          </span>
                          <span className="text-[11px] font-sans text-primary flex items-center gap-1 group-hover:translate-x-1.5 transition-transform">
                            View details
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Our Heritage Section */}
              <section className="bg-surface-low py-20 border-y border-outline-variant/20">
                <div className="max-w-7xl mx-auto px-6 md:px-16 grid md:grid-cols-2 items-center gap-12 md:gap-20">
                  <div className="relative">
                    <div className="aspect-square bg-neutral-900 rounded-2xl overflow-hidden shadow-2xl border border-outline-variant/40">
                      <img 
                        alt="Vintage Lebanese baker rolling dough in 1951 photograph" 
                        className="w-full h-full object-cover brightness-85"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuC8uHjE1ZNCbKZB70iysuu1_mqXiHssLiUgHmVyweREaBAaC4NWnOXG2dkSHGxBfecKs90-MiMdiY_3G90r294QvuexMntXhUHqi7jy0dOvwpXM0s1jPZ2785nPcgf8zkKZ9N255UIZz8xBfJK1EnD9JzvKpJBn5WIh-R0otVbmLY8ZlmlHHtfpvkluakBmUWZYR1EZjGQjaLWO-FEUELWNPIcPNZi8LkJ90o1Wa1_SAo6riHwKiJba3U_dmaEXd4-KpsO8zdNfjlit" 
                      />
                    </div>
                    {/* Floating year emblem */}
                    <div className="absolute -bottom-6 -right-6 bg-primary p-6 rounded-xl shadow-xl flex flex-col justify-center items-center text-[#412d00] min-w-40 border border-primary/20 hidden md:flex">
                      <span className="font-display text-4xl font-bold leading-none">70+</span>
                      <span className="font-sans text-[10px] uppercase font-bold tracking-widest mt-1 text-center leading-tight">
                        Years of Gold
                      </span>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <span className="font-sans text-xs md:text-sm font-semibold tracking-widest text-primary uppercase block">
                      Our Heritage
                    </span>
                    <h3 className="font-display text-3xl md:text-4xl font-bold leading-tight text-[#e5e2e1]">
                      A Legacy Crafted in Gold
                    </h3>
                    <p className="text-[#d1c5b4] text-sm md:text-base leading-relaxed font-light">
                      Since 1951, L'abeille D'or has been the beating heart of Lebanese confectionery craftsmanship. What started as a small, pristine family boutique in Mount Lebanon has grown into the undisputed golden standard of pastries, marrying age-old secret recipes with modern culinary precision.
                    </p>
                    <p className="text-[#9a8f80] text-xs md:text-sm leading-relaxed">
                      Every single ingredient is vetted with uncompromising, high-end standards—from our mountain-harvested honeycomb to the hand-sorted emerald pistachios of the North. We don't just bake sweets; we crystallize familial memories in gold.
                    </p>
                    <button 
                      onClick={() => setIsHeritageModalOpen(true)}
                      className="inline-flex items-center gap-2 text-primary font-sans text-sm font-semibold hover:gap-3 transition-all cursor-pointer pt-2 group"
                    >
                      Discover Our Full Story
                      <ArrowRight className="w-4 h-4 group-hover:text-white transition-colors" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Popular Right Now bento grid */}
              <section className="max-w-7xl mx-auto px-6 md:px-16 space-y-12">
                <div className="text-center space-y-3">
                  <h3 className="font-display text-2xl md:text-4xl font-bold text-[#e5e2e1]">
                    Popular Right Now
                  </h3>
                  <div className="w-20 h-0.5 bg-primary mx-auto" />
                  <p className="text-xs text-[#9a8f80]">
                    Trending selections and client-favorite delicacies this week in Beirut.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-6 h-auto md:h-[620px]">
                  {/* Bento unit 1 (large double brick) */}
                  <div 
                    onClick={() => navigateToProduct('signature-gift-collection')}
                    className="md:col-span-2 md:row-span-2 relative rounded-2xl overflow-hidden group cursor-pointer border border-outline-variant/30 hover:border-primary/40 transition-colors h-[300px] md:h-auto"
                  >
                    <img 
                      alt="Top view array of colorful pastries in gift boxes" 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 brightness-60"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAaqIxGnBEhZKYUOi3r-d5ynQgkqpYmVQvq_iZCxIguWVlW4QEBfVmvS3jXS74kjZAtayvxpvfgXT3oY8lvmFWXRH9rKWJRXD8atsPJ4UFTKzjm2gWYQFdh4Dcn7AvvOYSu8B_ET2cU74XpJojeIqB-ratYbrQWIvJqfdcGbAkElcdaaSMjL3nHtLDThtcj7COczNhp5tJaRSFFQSL41wqsVy48V91H1tbp93hW8Pkf8LATN5AeV6ZYitoKjRZRMw7PkmLfu4LGG89Y" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent p-6 md:p-8 flex flex-col justify-end">
                      <span className="text-primary font-sans text-[10px] uppercase tracking-widest font-bold mb-2">
                        Weekend Special
                      </span>
                      <h4 className="font-display text-xl md:text-2xl font-bold text-white mb-2">
                        Signature Gift Collection
                      </h4>
                      <p className="text-[#d1c5b4] text-xs max-w-sm font-light">
                        The perfect, geometrically precise assortment for esteemed corporate tokens and wedding celebrations.
                      </p>
                    </div>
                  </div>

                  {/* Bento unit 2 (long brick) */}
                  <div 
                    onClick={() => navigateToProduct('halawet-el-jibn')}
                    className="md:col-span-2 relative rounded-2xl overflow-hidden group cursor-pointer border border-outline-variant/30 hover:border-primary/40 transition-colors h-[220px] md:h-auto"
                  >
                    <img 
                      alt="Traditional clotted cream cheese rolls" 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 brightness-70"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCTaGGAa8p0ftYJq_O9FYQyIZq38NFGdSmqk-2fG5Bt31QM6qjUOjFDbawXdNMPs4N3JYauiapYrZmY-v9roZf0kISlqUkWp6kBYM2-0PU348TyVUO5eUiuaw-tEy11NZYP7Cd19txMPe54TWYKnvkixwBtEUJvHzTu0PrVyjXXC8aQWyQiA7_WwXl9jMT1_92CQfLpbQVmPYkN3tjvwzMWRxBL2gcEYWN6I1qOu818iP9O6QoCKTxXSbzaTG17KwoKxLuBCjtKNwMv" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent p-6 flex flex-col justify-end">
                      <span className="text-primary font-sans text-[10px] uppercase tracking-widest font-bold mb-1">
                        Trending
                      </span>
                      <h4 className="font-display text-lg md:text-xl font-bold text-white">
                        Halawet el Jibn
                      </h4>
                      <p className="text-[#d1c5b4] text-[11px] font-sans">
                        Beirut's sweet cheese sensation, daily fresh clotted Ashta.
                      </p>
                    </div>
                  </div>

                  {/* Bento unit 3 (standard brick - Osmalieh) */}
                  <div 
                    onClick={() => navigateToProduct('osmalieh')}
                    className="relative rounded-2xl overflow-hidden group cursor-pointer border border-outline-variant/30 hover:border-primary/40 transition-colors h-[200px] md:h-auto"
                  >
                    <img 
                      alt="Osmalieh crispy vermicelli pastry" 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 brightness-60"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXiQW7ENV1h3gB9E5NHUu43jDkM67yvRHWMeHKHEWU_cslnZAxlH9TWDjvLtPEvfeqg20MFFlmhijltgThr7RGXsr5n5FmPb76kFiyAHMjFioFTwD1n2NUPQh2vd3IWRIrF7CguHhTVtCqQIlqjlbvYX2kJW2MUDPJC87DLmKTPsECIa2GxWwFuAiUQM0kzutSlgqmH96wVyQUpydMUR_BcK0z_otwXOSxrcOPcBTqEivjlxI4iOz3wwpWg8BtL_pPUHMQfIHwPcLk" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-4 flex flex-col justify-end">
                      <h4 className="font-display text-sm font-bold text-white">
                        Osmalieh Crunch
                      </h4>
                      <span className="text-[10px] text-primary">Honey Drizzled</span>
                    </div>
                    {/* Hover mask */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center gap-2">
                      <span className="font-display text-sm font-semibold text-white">Osmalieh</span>
                      <span className="bg-primary hover:bg-white text-background px-4 py-1.5 rounded-full text-[10px] font-sans font-bold transition-transform active:scale-95">Open Detail</span>
                    </div>
                  </div>

                  {/* Bento unit 4 (standard brick - Truffles) */}
                  <div 
                    onClick={() => navigateToProduct('chocolate-truffles')}
                    className="relative rounded-2xl overflow-hidden group cursor-pointer border border-outline-variant/30 hover:border-primary/40 transition-colors h-[200px] md:h-auto"
                  >
                    <img 
                      alt="Gold-dusted spiced dark chocolate truffles" 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 brightness-60"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCr_tgh33qvbcKu2Uh15UZPnLAi1Y-kaJ-G3k4NJRNrOon6DZYgjbkFiqp-XkdYlcnGaS1psKzuGdKB85X3sougLcmblhuAQJENpOHjKtl23eoXoAsp8gbdWptgRjAlM62pker8vefzK92b7vkVqfLTTsyXBzu_QZ_xbLxLsXrNFBO65aGnxyZW3nDbyHgW7srMGK_qtdHpxtddIpyPFtbohr7WFDKfhRjEOdoaW2bZdYJHfgX1UiZSxXf7gm1LL5CuqWdk3o0MwbnZ" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-4 flex flex-col justify-end">
                      <h4 className="font-display text-sm font-bold text-white">
                        Gold Truffles
                      </h4>
                      <span className="text-[10px] text-primary">Spice Infused</span>
                    </div>
                    {/* Hover mask */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center gap-2">
                      <span className="font-display text-sm font-semibold text-white">Spiced Truffles</span>
                      <span className="bg-primary hover:bg-white text-background px-4 py-1.5 rounded-full text-[10px] font-sans font-bold transition-transform active:scale-95">Open Detail</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Call-to-action boutiques banner */}
              <section className="max-w-7xl mx-auto px-6 md:px-16">
                <div className="relative bg-primary-container rounded-[2rem] p-12 md:p-20 flex flex-col items-center text-center overflow-hidden border border-primary/20">
                  {/* Fine damask texture overlay */}
                  <div 
                    className="absolute inset-0 opacity-8 pointer-events-none mix-blend-overlay"
                    style={{ 
                      backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCw904H-wMAjns_WO7EdfhUhff_A4WnXEQJhzG6nQfnkyKJcidAUDI8OOScAglBfxHZ7-WI7SkZ25cSQA2v2k8sPY2BcGkOH6L6wgQts9tUMNYMp69K7Ijy-XrokU8-bLsbCVEgx8z6uy1FCODpjmURMHxBikaDllxawTE0tibAbyoFlAlP36EiObHfByTfy5HRAPIxTI7vZLZM2wHk_74GRQ0xn4EtfvkREy05jW2ad3fH7kQ_gFB8q-zJ_lkFO0uioyy0TvCheOac')",
                      backgroundSize: '300px'
                    }}
                  />
                  
                  <span className="font-sans text-xs font-semibold tracking-widest text-[#412d00] uppercase block mb-4">
                    Visit Our Boutiques
                  </span>
                  <h2 className="font-display text-3xl md:text-5xl font-bold text-[#4e3700] max-w-2xl leading-tight mb-6">
                    Experience the Magic in Person
                  </h2>
                  <p className="text-[#412d00] text-sm md:text-base max-w-xl font-light mb-8">
                    Step inside one of our beautiful boutiques located in Beirut, Jounieh, or Tripoli, and immerse yourself in the warm aroma of caramelized sugars and melted chocolates.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                    <button 
                      onClick={() => changeScreen('locations')}
                      className="bg-[#4e3700] hover:bg-[#5d4201] text-primary px-8 py-4 rounded-lg font-sans font-semibold text-xs tracking-wider uppercase transition-colors active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <MapPin className="w-4 h-4" />
                      Find a Boutique
                    </button>
                    <button 
                      onClick={() => openBooking(BOUTIQUES[0])}
                      className="bg-transparent border border-[#4e3700] hover:bg-[#4e3700]/10 text-[#4e3700] px-8 py-4 rounded-lg font-sans font-semibold text-xs tracking-wider uppercase transition-all active:scale-95 cursor-pointer"
                    >
                      Book a Gift Consultation
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* B. MENU VIEW */}
          {activeScreen === 'menu' && (
            <motion.div 
              key="menu-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-7xl mx-auto px-6 md:px-16 py-8 space-y-10"
            >
              {/* Menu Title header */}
              <div className="text-center space-y-3">
                <h2 className="font-display text-3xl md:text-5xl font-bold text-[#e5e2e1]">
                  The Signature Menu
                </h2>
                <div className="w-16 h-0.5 bg-primary mx-auto" />
                <p className="text-xs text-[#d1c5b4] max-w-md mx-auto">
                  Browse our artisanal confectionery portfolio. Select any delicacy to customize packing formats, check allergens, or initiate priority delivery.
                </p>
              </div>

              {/* Search & Filter segment */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-surface-low p-4 rounded-2xl border border-outline-variant/20">
                {/* Search string */}
                <div className="relative w-full md:w-80">
                  <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-primary">
                    <Search className="w-4 h-4" />
                  </span>
                  <input 
                    type="text"
                    placeholder="Search pastries..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#131313] border border-outline-variant/40 rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#e5e2e1] focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all font-sans"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute inset-y-0 right-3 flex items-center text-neutral-400 hover:text-primary"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Categories filter layout */}
                <div className="flex flex-wrap gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
                  {[
                    { id: 'all', label: 'All Pastries' },
                    { id: 'knefeh', label: 'Knefehs' },
                    { id: 'traditional', label: 'Traditional' },
                    { id: 'maamoul', label: 'Maamouls' },
                    { id: 'gifts', label: 'Luxe Gift Boxes' }
                  ].map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`px-4 py-2 rounded-lg font-sans text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${selectedCategory === category.id ? 'bg-primary text-[#412d00] font-semibold shadow-md' : 'bg-surface hover:bg-neutral-800 text-[#d1c5b4]'}`}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Categorized list items */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 bg-surface-low rounded-2xl border border-outline-variant/20 space-y-4">
                  <AlertTriangle className="w-10 h-10 text-primary mx-auto" />
                  <p className="text-sm text-[#d1c5b4]">No pastries match your search criteria.</p>
                  <button 
                    onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                    className="text-primary font-sans text-xs font-semibold hover:underline"
                  >
                    Clear Filter
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts.map((product) => (
                    <div 
                      key={product.id}
                      onClick={() => navigateToProduct(product.id)}
                      className="bg-surface rounded-xl overflow-hidden border border-outline-variant/30 group hover:border-primary/40 transition-all duration-300 shadow-md cursor-pointer flex flex-col justify-between"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900">
                        <img 
                          alt={product.name} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          src={product.imageUrl} 
                        />
                        {product.tag && (
                          <div className="absolute top-4 right-4 bg-primary text-[#412d00] px-3 py-1 rounded-full text-[9px] font-sans font-bold tracking-wider uppercase shadow-md">
                            {product.tag}
                          </div>
                        )}
                        {product.isChefSpecial && (
                          <div className="absolute bottom-4 left-4 bg-secondary-container text-primary px-3 py-1 rounded-full text-[9px] font-sans font-bold tracking-normal uppercase shadow-lg border border-primary/20 backdrop-blur-xs">
                            Chef's Special
                          </div>
                        )}
                      </div>
                      
                      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                        <div>
                          <h3 className="font-display text-base md:text-lg font-bold text-[#e5e2e1] group-hover:text-primary transition-colors leading-snug">
                            {product.name}
                          </h3>
                          <p className="text-[11px] text-[#9a8f80] line-clamp-2 mt-1 leading-relaxed">
                            {product.subtitle}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-outline-variant/30">
                          <span className="font-sans text-xs text-primary font-bold tracking-wide">
                            LBP {product.price.toLocaleString()}
                          </span>
                          <span className="text-[10px] font-sans text-primary group-hover:translate-x-1 transition-transform flex items-center gap-1">
                            Customize
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* C. PRODUCT DETAIL CUSTOMIZER VIEW (Matches Knefe layout specifically) */}
          {activeScreen === 'detail' && (
            <motion.div 
              key="detail-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              {/* Hero product Banner image */}
              <section className="relative w-full h-[45vh] md:h-[55vh] overflow-hidden flex flex-col justify-end">
                <img 
                  alt={selectedProduct.name} 
                  className="absolute inset-0 w-full h-full object-cover scaled-img-hero transition-transform duration-10000"
                  src={selectedProduct.imageUrl} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#131313] via-black/40 to-transparent" />
                
                <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-16 pb-8 text-white">
                  <div className="space-y-3">
                    <span className="inline-block px-3 py-1 bg-[#5b403c] text-primary border border-primary/20 rounded-full font-sans text-[10px] font-semibold tracking-wider uppercase backdrop-blur-xs">
                      {selectedProduct.isChefSpecial ? "Chef's Special" : selectedProduct.isBestSeller ? "Signature Best Seller" : "Artisanal Crafted"}
                    </span>
                    <h2 className="font-display text-3xl md:text-6xl font-bold tracking-tight">
                      {selectedProduct.name}
                    </h2>
                    <p className="font-display text-lg md:text-2xl text-primary tracking-wide">
                      LBP {selectedProduct.price.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Back button link */}
                <button 
                  onClick={() => setActiveScreen('menu')}
                  className="absolute top-6 left-6 md:left-16 bg-black/60 hover:bg-black text-white p-2.5 rounded-full backdrop-blur-md border border-neutral-700 hover:text-primary transition-colors cursor-pointer active:scale-90 flex items-center justify-center"
                  title="Go Back to Menu"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </section>

              {/* Product customized details grid */}
              <div className="max-w-7xl mx-auto px-6 md:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 pb-20">
                {/* Left primary information (8 columns) */}
                <div className="lg:col-span-8 space-y-12">
                  {/* Part A: Description */}
                  <div className="space-y-4">
                    <h3 className="font-display text-xl md:text-2xl font-semibold border-b border-outline-variant/30 pb-3 text-primary">
                      Description
                    </h3>
                    <p className="text-[#e5e2e1] text-sm md:text-base leading-relaxed font-light">
                      {selectedProduct.description}
                    </p>
                  </div>

                  {/* Part B: Ingredients & Allies warning */}
                  <div className="space-y-4">
                    <h3 className="font-display text-xl md:text-2xl font-semibold border-b border-outline-variant/30 pb-3 text-primary">
                      Ingredients &amp; Allergen Profile
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Ingredients */}
                      <div className="space-y-3">
                        <h4 className="font-sans text-xs uppercase tracking-widest text-[#9a8f80] font-semibold">
                          Key Sourced Ingredients
                        </h4>
                        <ul className="space-y-2.5">
                          {selectedProduct.ingredients?.map((ing, i) => (
                            <li key={i} className="flex items-center text-xs text-[#d1c5b4] font-sans">
                              <CheckCircle className="w-4 h-4 mr-3 text-primary shrink-0" />
                              {ing}
                            </li>
                          )) || (
                            <li className="flex items-center text-xs text-[#d1c5b4] font-sans">
                              <CheckCircle className="w-4 h-4 mr-3 text-primary" />
                              Premium Organic Pastry Flour &amp; Natural Sugars
                            </li>
                          )}
                        </ul>
                      </div>

                      {/* Allergens Warn */}
                      <div className="bg-surface-low p-5 rounded-xl border border-outline-variant/30 space-y-3">
                        <div className="flex items-center text-xs uppercase tracking-widest text-primary font-bold">
                          <AlertTriangle className="w-4 h-4 mr-2 text-primary animate-pulse" />
                          Allergen Warning
                        </div>
                        <p className="text-[11px] text-[#9a8f80] font-sans leading-relaxed">
                          Prepared in kitchens handling sesame seeds, tree nuts, flour starches, and organic butter lipids. If highly sensitive, please notify before booking checkout.
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {selectedProduct.allergens?.map((all, i) => (
                            <span 
                              key={i}
                              className="bg-[#131313] border border-outline-variant text-[#d1c5b4] px-2.5 py-1 rounded text-[10px] font-sans"
                            >
                              {all}
                            </span>
                          )) || (
                            <span className="bg-[#131313] border border-outline-variant text-[#d1c5b4] px-2.5 py-1 rounded text-[10px] font-sans">
                              Gluten / Dairy
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Part C: Pairs well beverages section */}
                  {selectedProduct.pairsWithIds && selectedProduct.pairsWithIds.length > 0 && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-baseline border-b border-outline-variant/30 pb-3">
                        <h3 className="font-display text-xl md:text-2xl font-semibold text-primary">
                          Pairs well with
                        </h3>
                        <button 
                          onClick={() => changeScreen('menu')}
                          className="text-primary text-xs font-semibold hover:underline"
                        >
                          View Full Menu
                        </button>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {PAIR_PRODUCTS.map((beverage) => {
                          const isSelected = selectedPairs.includes(beverage.id);
                          return (
                            <div 
                              key={beverage.id}
                              onClick={() => {
                                setSelectedPairs(prev => 
                                  prev.includes(beverage.id) 
                                    ? prev.filter(id => id !== beverage.id)
                                    : [...prev, beverage.id]
                                );
                              }}
                              className={`bg-surface p-3 rounded-xl border transition-all cursor-pointer select-none text-center ${isSelected ? 'border-primary shadow-md' : 'border-outline-variant/35 hover:border-outline'}`}
                            >
                              <div className="aspect-square rounded-lg overflow-hidden bg-neutral-900 mb-3 relative">
                                <img 
                                  alt={beverage.name} 
                                  className="w-full h-full object-cover"
                                  src={beverage.imageUrl} 
                                />
                                {isSelected && (
                                  <div className="absolute inset-0 bg-primary/20 backdrop-blur-3xs flex items-center justify-center">
                                    <div className="bg-primary text-[#412d00] p-1 rounded-full">
                                      <Check className="w-4 h-4 font-bold" />
                                    </div>
                                  </div>
                                )}
                              </div>
                              <h4 className="font-sans text-xs font-semibold text-[#e5e2e1] leading-tight">
                                {beverage.name}
                              </h4>
                              <p className="text-[11px] text-primary/80 mt-1 font-sans">
                                + LBP {beverage.price.toLocaleString()}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right hand side customized checklist billing card (4 columns) */}
                <div className="lg:col-span-4 lg:sticky lg:top-24 h-fit">
                  <div className="bg-surface p-6 md:p-8 rounded-2xl shadow-xl border border-outline-variant/30 space-y-6">
                    {/* Size and Packing */}
                    <div className="space-y-2">
                      <label className="block text-xs uppercase tracking-widest text-[#9a8f80] font-sans">
                        Packaging Format
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Standard Box', 'Luxury Gift Box'].map((opt) => (
                          <button
                            key={opt}
                            onClick={() => setDetailOption(opt)}
                            className={`py-2 text-xs font-sans rounded-lg border cursor-pointer select-none transition-all ${detailOption === opt ? 'bg-primary text-[#412d00] border-primary font-semibold' : 'bg-[#131313] text-[#d1c5b4] border-outline-variant/40 hover:border-outline'}`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center justify-between py-4 border-y border-outline-variant/30">
                      <span className="font-sans text-sm text-[#d1c5b4]">Quantity</span>
                      <div className="flex items-center space-x-4 bg-surface-low px-3.5 py-1.5 rounded-full border border-outline-variant/20">
                        <button 
                          className="w-7 h-7 flex items-center justify-center text-primary hover:bg-primary-container hover:text-white rounded-full transition-colors active:scale-90 font-bold"
                          onClick={() => setDetailQty(prev => Math.max(1, prev - 1))}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-display font-semibold text-sm w-6 text-center text-[#e5e2e1]">
                          {detailQty}
                        </span>
                        <button 
                          className="w-7 h-7 flex items-center justify-center text-primary hover:bg-primary-container hover:text-white rounded-full transition-colors active:scale-90 font-bold"
                          onClick={() => setDetailQty(prev => prev + 1)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Dynamic Real-time Calculations inside card */}
                    <div className="space-y-3 font-sans text-xs">
                      <div className="flex justify-between text-[#9a8f80]">
                        <span>Unit Price</span>
                        <span>LBP {selectedProduct.price.toLocaleString()}</span>
                      </div>
                      
                      {detailOption === 'Luxury Gift Box' && (
                        <div className="flex justify-between text-[#9a8f80]">
                          <span>Premium Packing Supplement</span>
                          <span>+ LBP 35,000</span>
                        </div>
                      )}
                      
                      {selectedPairs.map(beverageId => {
                        const bev = PAIR_PRODUCTS.find(p => p.id === beverageId);
                        return bev ? (
                          <div key={bev.id} className="flex justify-between text-[#9a8f80]">
                            <span>With {bev.name} Accompany</span>
                            <span>+ LBP {bev.price.toLocaleString()}</span>
                          </div>
                        ) : null;
                      })}

                      <div className="flex justify-between text-white font-semibold pt-2 border-t border-dashed border-outline-variant/30">
                        <span>Luxe Subtotal</span>
                        <span className="text-primary font-bold">
                          LBP {(
                            (selectedProduct.price + (detailOption === 'Luxury Gift Box' ? 35000 : 0)) * detailQty + 
                            selectedPairs.reduce((sum, id) => sum + (PAIR_PRODUCTS.find(p => p.id === id)?.price || 0), 0)
                          ).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Buttons CTA inside Sidebar */}
                    <div className="space-y-3 pt-2">
                      <button 
                        onClick={() => addToCartFromDetail(selectedProduct)}
                        className="w-full py-4 bg-primary hover:bg-[#ffdea5] text-[#412d00] rounded-lg font-sans font-semibold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 active:scale-95 cursor-pointer shadow-lg"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        Add to Selection Bag
                      </button>
                      <button 
                        onClick={() => {
                          // Quick add to cart then trigger Checkout Schedule
                          addToCartFromDetail(selectedProduct);
                          setIsCartOpen(true);
                        }}
                        className="w-full py-4 border border-outline hover:bg-primary-container hover:text-white text-primary rounded-lg font-sans font-semibold text-xs tracking-wider uppercase transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Truck className="w-4 h-4 text-primary" />
                        Schedule Courier Delivery
                      </button>
                    </div>

                    {/* Estimated delivery parameters label */}
                    <div className="flex items-center gap-2.5 text-[11px] text-[#9a8f80] pt-4 border-t border-outline-variant/20 font-sans">
                      <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                      Estimated priority dispatch: 45-60 mins
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* D. BOUTIQUE LOCATIONS VIEW */}
          {activeScreen === 'locations' && (
            <motion.div 
              key="locations-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-7xl mx-auto px-6 md:px-16 py-8 space-y-12"
            >
              <div className="text-center space-y-2">
                <h2 className="font-display text-3xl md:text-5xl font-bold text-[#e5e2e1]">
                  Our Boutique Network
                </h2>
                <div className="w-16 h-0.5 bg-primary mx-auto" />
                <p className="text-xs text-[#9a8f80] max-w-lg mx-auto">
                  Step into the universe of premium Lebanese confectionery. Visit our boutiques to handcraft custom assortments or book tailored consultations.
                </p>
              </div>

              {/* Boutiques lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {BOUTIQUES.map((boutique) => (
                  <div 
                    key={boutique.id}
                    className="bg-surface rounded-2xl overflow-hidden border border-outline-variant/30 flex flex-col justify-between shadow-lg"
                  >
                    <div className="relative h-[220px] bg-neutral-900">
                      <img 
                        alt={boutique.name} 
                        className="w-full h-full object-cover scale-101 brightness-75"
                        src={boutique.image} 
                      />
                      <div className="absolute top-4 right-4 bg-[#1a1a19] text-primary border border-primary/20 px-3 py-1 rounded-full text-[10px] font-sans font-bold tracking-wide uppercase backdrop-blur-xs">
                        Open Spot
                      </div>
                    </div>

                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h3 className="font-display text-lg md:text-xl font-bold text-white">
                          {boutique.name}
                        </h3>
                        <p className="text-[#d1c5b4] text-xs font-sans flex items-start">
                          <MapPin className="w-4 h-4 text-primary mr-2.5 shrink-0 mt-0.5" />
                          {boutique.address}
                        </p>
                        <p className="text-[#9a8f80] text-xs font-sans flex items-center pt-1">
                          <Clock className="w-4 h-4 text-primary mr-2.5 shrink-0" />
                          {boutique.hours}
                        </p>
                        <p className="text-[#9a8f80] text-xs font-sans flex items-center">
                          <Phone className="w-4 h-4 text-primary mr-2.5 shrink-0" />
                          {boutique.phone}
                        </p>
                      </div>

                      {/* Map and appointment booking */}
                      <div className="pt-4 border-t border-outline-variant/30 flex gap-4">
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(boutique.name + ' ' + boutique.address)}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex-1 py-2.5 bg-[#131313] hover:bg-[#20201f] text-primary border border-outline-variant/40 hover:border-primary/40 rounded-lg text-xs font-sans font-semibold text-center transition-all cursor-pointer block"
                        >
                          View Map Directions
                        </a>
                        <button
                          onClick={() => openBooking(boutique)}
                          className="flex-1 py-2.5 bg-primary hover:bg-[#ffdea5] text-[#412d00] rounded-lg text-xs font-sans font-semibold text-center transition-all cursor-pointer block"
                        >
                          Book Appt
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Consultation prompt */}
              <div className="bg-surface-low p-8 rounded-2xl border border-outline-variant/35 grid md:grid-cols-12 items-center gap-6">
                <div className="md:col-span-8 space-y-2">
                  <h3 className="font-display text-lg md:text-xl font-bold text-primary">
                    Are you planning an esteemed celebration?
                  </h3>
                  <p className="text-xs text-[#9a8f80] leading-relaxed max-w-2xl">
                    Our master pâtissiers accommodate wedding events, state functions, and high-level corporate events throughout Lebanon. Book a signature pastry tasting consultation at our flagship Beirut store.
                  </p>
                </div>
                <div className="md:col-span-4 justify-end flex">
                  <button 
                    onClick={() => openBooking(BOUTIQUES[1])}
                    className="w-full md:w-auto py-3 px-8 bg-[#2a2a29] border border-primary/30 hover:bg-[#343433] hover:text-primary rounded-lg text-xs font-sans font-semibold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Select time &amp; book consultation
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* E. AUTHENTICATION & CUSTOMER PROFILE VIEW */}
          {activeScreen === 'profile' && (
            <motion.div 
              key="profile-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-4xl mx-auto px-6 py-8 space-y-10"
            >
              {!currentUser ? (
                /* ----------------- LOGIN / REGISTER PANEL ----------------- */
                <div className="max-w-md mx-auto bg-[#1a1a19] rounded-2xl border border-outline-variant/30 p-8 space-y-6 shadow-2xl">
                  {/* Luxury Brand Header */}
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary mx-auto">
                      <LockIcon className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      Prestige Patron Portal
                    </h3>
                    <p className="text-xs text-[#9a8f80] font-sans">
                      {isSigningUp 
                        ? "Register to place custom chocolate orders and view live tracking."
                        : "Sign in to access secure boutique dispatches."}
                    </p>
                  </div>

                  {/* Role Tab Selector */}
                  <div className="grid grid-cols-2 bg-[#131313] p-1.5 rounded-xl border border-outline-variant/20 font-sans font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('customer');
                        setAuthError(null);
                        setIsSigningUp(false);
                      }}
                      className={`py-2.5 px-3 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                        authMode === 'customer' 
                          ? 'bg-primary text-[#412d00] font-extrabold shadow-md' 
                          : 'text-[#9a8f80] hover:text-white font-medium'
                      }`}
                    >
                      Honored Patron
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('owner');
                        setAuthError(null);
                        setIsSigningUp(false);
                      }}
                      className={`py-2.5 px-3 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                        authMode === 'owner' 
                          ? 'bg-[#5b403c] text-primary font-extrabold shadow-md' 
                          : 'text-[#9a8f80] hover:text-white font-medium'
                      }`}
                    >
                      Boutique Owner (Admin)
                    </button>
                  </div>

                  {/* Errors */}
                  {authError && (
                    <div className="p-3 bg-red-400/10 border border-red-400/20 text-red-400 text-xs rounded-lg font-sans text-center">
                      {authError}
                    </div>
                  )}

                  {/* Form */}
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!authEmail) {
                        setAuthError("Email is required.");
                        return;
                      }
                      if ((isSigningUp || authMode === 'customer') && !authName) {
                        setAuthError("Please specify your name.");
                        return;
                      }
                      handleLogin(authName || "Honored Patron", authEmail);
                    }}
                    className="space-y-4 font-sans text-xs"
                  >
                    {(isSigningUp || authMode === 'customer') && (
                      <div className="space-y-1">
                        <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px] font-semibold">
                          Your Full Name
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 w-4 h-4 text-[#9a8f80]" />
                          <input 
                            type="text" 
                            required={isSigningUp || authMode === 'customer'}
                            placeholder="Ex. Elias Jalloul"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            className="w-full bg-[#131313] border border-outline-variant/30 rounded-lg p-3 pl-10 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all"
                          />
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px] font-semibold">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 w-4 h-4 text-[#9a8f80]" />
                        <input 
                          type="email" 
                          required
                          placeholder={authMode === 'owner' ? "Enter owner admin email..." : "yourname@example.com"}
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          className="w-full bg-[#131313] border border-outline-variant/30 rounded-lg p-3 pl-10 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px] font-semibold">
                        Password
                      </label>
                      <div className="relative">
                        <LockIcon className="absolute left-3 top-3 w-4 h-4 text-[#9a8f80]" />
                        <input 
                          type="password" 
                          required
                          placeholder="••••••••"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          className="w-full bg-[#131313] border border-outline-variant/30 rounded-lg p-3 pl-10 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all"
                        />
                      </div>
                    </div>

                    {/* Submit */}
                    <button 
                      type="submit"
                      className="w-full py-3 bg-primary hover:bg-[#ffdea5] text-[#412d00] rounded-xl font-semibold uppercase tracking-wider transition-all mt-4 cursor-pointer text-center text-xs"
                    >
                      {isSigningUp ? "Create Prestige Account" : authMode === 'owner' ? "Deploy Owner Keys" : "Access Prestige Room"}
                    </button>
                  </form>

                  {/* Switch trigger if not owner */}
                  {authMode === 'customer' && (
                    <div className="text-center pt-2">
                      <button 
                        onClick={() => {
                          setIsSigningUp(!isSigningUp);
                          setAuthError(null);
                        }}
                        className="text-xs text-primary hover:underline font-sans cursor-pointer"
                      >
                        {isSigningUp 
                          ? "Already have an account? Sign In" 
                          : "New to L'abeille D'or? Create an Account"}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* ----------------- ACTIVE PROFILE DASHBOARD ----------------- */
                <div className="space-y-10">
                  {/* Dynamic 3D Metal VIP Card */}
                  <div 
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                      const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
                      setLoyaltyCoords({ x, y });
                    }}
                    onMouseEnter={() => setIsLoyaltyHovered(true)}
                    onMouseLeave={() => {
                      setIsLoyaltyHovered(false);
                      setLoyaltyCoords({ x: 0, y: 0 });
                    }}
                    className="relative cursor-pointer select-none max-w-2xl mx-auto"
                    style={{ perspective: "1200px" }}
                  >
                    <div 
                      className="bg-gradient-to-br from-[#1c1c1b] via-[#2d2315] to-[#121212] rounded-2xl p-6 md:p-8 border border-primary/30 relative overflow-hidden shadow-xl transition-all duration-300 ease-out"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: isLoyaltyHovered 
                          ? `rotateX(${-loyaltyCoords.y * 14}deg) rotateY(${loyaltyCoords.x * 14}deg) scale(1.025)` 
                          : "rotateX(0deg) rotateY(0deg) scale(1)",
                        boxShadow: isLoyaltyHovered 
                          ? "0 30px 60px rgba(0, 0, 0, 0.75), 0 0 45px rgba(233, 193, 118, 0.2)" 
                          : "0 15px 30px rgba(0, 0, 0, 0.5)"
                      }}
                    >
                      {/* Reflection glass effect */}
                      <div 
                        className="absolute inset-0 z-5 pointer-events-none mix-blend-overlay transition-opacity duration-300"
                        style={{
                          opacity: isLoyaltyHovered ? 0.75 : 0.15,
                          background: `radial-gradient(circle at ${(loyaltyCoords.x + 1) * 50}% ${(loyaltyCoords.y + 1) * 50}%, rgba(255, 230, 180, 0.25) 0%, rgba(255, 255, 255, 0) 65%)`
                        }}
                      />

                      {/* Pattern decoration */}
                      <div 
                        className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
                        style={{ 
                          backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCw904H-wMAjns_WO7EdfhUhff_A4WnXEQJhzG6nQfnkyKJcidAUDI8OOScAglBfxHZ7-WI7SkZ25cSQA2v2k8sPY2BcGkOH6L6wgQts9tUMNYMp69K7Ijy-XrokU8-bLsbCVEgx8z6uy1FCODpjmURMHxBikaDllxawTE0tibAbyoFlAlP36EiObHfByTfy5HRAPIxTI7vZLZM2wHk_74GRQ0xn4EtfvkREy05jW2ad3fH7kQ_gFB8q-zJ_lkFO0uioyy0TvCheOac')",
                          backgroundSize: '250px'
                        }}
                      />
                      
                      <div 
                        className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6"
                        style={{
                          transform: isLoyaltyHovered ? "translate3d(0, 0, 20px)" : "translate3d(0, 0, 0px)",
                          transition: "transform 0.25s ease-out font-sans"
                        }}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/30 text-primary uppercase text-xl font-bold">
                            {currentUser.name.slice(0, 2)}
                          </div>
                          <div className="text-left font-sans">
                            <div className="flex items-center gap-2">
                              <h2 className="font-display text-xl md:text-2xl font-bold text-white leading-none">
                                {currentUser.name}
                              </h2>
                              <span className={`border text-[9px] font-sans font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                                currentUser.role === 'owner' ? 'bg-[#5b403c] text-primary border-primary/30' : 'bg-neutral-800 text-[#9a8f80] border-neutral-700'
                              }`}>
                                {currentUser.role === 'owner' ? "Boutique Owner" : "Patron Member"}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#9a8f80] mt-1 font-mono">
                              {currentUser.email} • ID: {Math.floor(10000000 + Math.random() * 90000000)}
                            </p>
                          </div>
                        </div>

                        {/* Interactive QR representation */}
                        <div className="flex flex-col items-center shrink-0 bg-white/5 p-2 rounded-xl border border-outline-variant/30 text-center">
                          <QrCode className="w-14 h-14 text-white" />
                          <span className="text-[8px] text-[#9a8f80] font-sans tracking-wide mt-1 uppercase">
                            Boutique VIP License
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Operational Switcher actions if Owner */}
                  {currentUser.role === 'owner' && (
                    <div className="bg-[#5b403c]/20 border border-[#5b403c]/35 p-6 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans max-w-2xl mx-auto">
                      <div className="space-y-1 text-left">
                        <p className="text-sm font-bold text-[#e5e2e1] uppercase tracking-wide">
                          Administrative Authorization Active
                        </p>
                        <p className="text-xs text-[#9a8f80]">
                          You are registered under the official store owner email profile. Click to operate incoming delivery registries.
                        </p>
                      </div>
                      <button 
                        onClick={() => changeScreen('owner')}
                        className="py-2.5 px-6 bg-primary hover:bg-[#ffdea5] text-[#412d00] rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-md inline-flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <History className="w-4 h-4" />
                        Admin Console
                      </button>
                    </div>
                  )}

                  {/* Profile parameters grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-surface p-5 rounded-xl border border-outline-variant/30 text-center font-sans">
                      <span className="text-xs text-[#9a8f80] uppercase tracking-wider block">
                        Patron Level
                      </span>
                      <p className="font-display text-3xl font-bold text-primary mt-1">
                        Gold Prestige
                      </p>
                      <span className="text-[10px] text-[#9a8f80] block mt-1">
                        Enjoy priority dispatch and limited recipes
                      </span>
                    </div>
                    
                    <div className="bg-surface p-5 rounded-xl border border-outline-variant/30 text-center font-sans">
                      <span className="text-xs text-[#9a8f80] uppercase tracking-wider block">
                        Registered Email Address
                      </span>
                      <p className="font-display text-sm font-semibold text-white mt-3 truncate select-all font-mono">
                        {currentUser.email}
                      </p>
                      <span className="text-[10px] text-[#9a8f80] block mt-1">
                        Linked account for delivery invoices
                      </span>
                    </div>
                    
                    <div className="bg-surface p-5 rounded-xl border border-outline-variant/30 text-center font-sans">
                      <span className="text-xs text-[#9a8f80] uppercase tracking-wider block">
                        Boutique Terminals
                      </span>
                      <p className="font-display text-sm font-semibold text-white mt-3.5 flex items-center justify-center gap-1">
                        <MapPin className="w-4 h-4 text-primary shrink-0" />
                        BeirutFlagship, Lebanon
                      </p>
                      <span className="text-[9px] text-[#9a8f80] block mt-1">
                        Ashrafieh &amp; Jounieh delivery hubs
                      </span>
                    </div>
                  </div>

                  {/* Customer Order History connected live to Server */}
                  <div className="space-y-4">
                    <h3 className="font-display text-lg md:text-xl font-bold text-primary border-b border-outline-variant/30 pb-2 text-left">
                      Your Signature Order Log
                    </h3>
                    
                    {(() => {
                      const userOrders = ownerOrders.filter(o => o.userEmail.toLowerCase() === currentUser.email.toLowerCase());

                      if (userOrders.length === 0) {
                        return (
                          <div className="py-10 text-center bg-surface-low border border-outline-variant/20 rounded-xl space-y-2 max-w-xl mx-auto font-sans">
                            <ShoppingBag className="w-10 h-10 text-[#9a8f80]/40 mx-auto" />
                            <h4 className="font-bold text-white text-sm">No custom orders found yet!</h4>
                            <p className="text-xs text-[#9a8f80] max-w-sm mx-auto leading-relaxed">
                              You haven't requested any dessert dispatches under this profile yet. Once you place an order in the shopping cart, they will stream here in real-time.
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-3">
                          {userOrders.map((order) => (
                            <div 
                              key={order.id}
                              className="bg-surface-low p-4 rounded-xl border border-outline-variant/20 flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans text-xs text-left"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-xs font-bold text-primary">{order.id}</span>
                                  <span className="text-neutral-500 text-[10px]">• {new Date(order.createdAt).toLocaleString()}</span>
                                  <span className={`text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded font-bold ${
                                    order.status === 'Received' ? 'bg-red-400/10 text-red-400 border border-red-400/20' :
                                    order.status === 'Preparing' ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20' :
                                    order.status === 'Out for Delivery' ? 'bg-blue-400/10 text-blue-400 border border-blue-400/20' :
                                    order.status === 'Cancelled' ? 'bg-red-500/15 text-red-400 border border-red-500/30' :
                                    'bg-green-500/15 text-green-400 border border-green-500/20'
                                  }`}>
                                    {order.status === 'Cancelled' ? 'Deleted by Boutique' : order.status}
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#9a8f80] space-y-1">
                                  <p className="font-medium text-white">
                                    {order.items.map((it: any) => `${it.quantity}x ${it.name} (${it.selectedOption})`).join(', ')}
                                  </p>
                                  <p className="text-[10px] text-[#9a8f80]/70 truncate">
                                    Delivery: {order.deliveryAddress}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between md:justify-end gap-6 pt-2 border-t border-outline-variant/20 md:border-t-0 md:pt-0">
                                <span className="font-bold text-white font-mono text-sm">LBP {order.total.toLocaleString()}</span>
                                <div className="flex items-center gap-1 bg-[#131313] px-2.5 py-1 rounded border border-outline-variant/30 text-[#9a8f80]">
                                  <Clock className="w-3.5 h-3.5 text-primary" />
                                  <span className="text-[10px]">{order.scheduleTime}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Logout command */}
                  <div className="pt-6 border-t border-outline-variant/30 text-center">
                    <button 
                      onClick={handleLogout}
                      className="py-2.5 px-8 bg-neutral-800 hover:bg-neutral-700/80 hover:text-red-400 text-white rounded-xl text-xs font-sans font-semibold uppercase tracking-wider transition-all border border-neutral-700 cursor-pointer"
                    >
                      Process Log Out
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* F. HERITAGE MODAL VIEW */}
          {activeScreen === 'heritage' && (
            <motion.div 
              key="heritage-view"
              className="max-w-3xl mx-auto px-6 py-8 space-y-6"
            >
              {/* Simply route back or keep standard */}
              <div className="text-center">
                <h2 className="font-display text-4xl">Under development</h2>
              </div>
            </motion.div>
          )}

          {/* G. API SANDBOX & AI VIEW */}
          {activeScreen === 'api' && null}
          {false && (
            <motion.div 
              key="api-sandbox-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-7xl mx-auto px-6 md:px-16 py-8 space-y-10"
            >
              {/* Header Title */}
              <div className="text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-primary/10 border border-primary/25 text-primary text-[10px] font-sans font-bold uppercase tracking-widest mx-auto">
                  <Code className="w-3.5 h-3.5" />
                  REST API Developer Playground
                </div>
                <h2 className="font-display text-3xl md:text-5xl font-bold text-[#e5e2e1]">
                  Confectionery API &amp; AI Sandbox
                </h2>
                <div className="w-16 h-0.5 bg-primary mx-auto" />
                <p className="text-xs text-[#9a8f80] max-w-xl mx-auto font-sans">
                  Analyze raw structural payloads or converse with our virtual luxury concierge. This interface connects physically directly to our Express.js backend services powered by Gemini 3.5 Flash.
                </p>
              </div>

              {/* Bento Layout Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left side: Live Chat Assistant (col-span-12 lg:col-span-5) */}
                <div className="lg:col-span-5 bg-surface rounded-2xl border border-outline-variant/30 overflow-hidden flex flex-col h-[650px] shadow-xl justify-between">
                  {/* Chat header */}
                  <div className="p-4 bg-surface-low border-b border-outline-variant/30 flex items-center justify-between font-sans">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/15 border border-primary/35 flex items-center justify-center text-primary relative">
                        <Sparkles className="w-5 h-5" />
                        <span className="absolute -bottom-1 -right-1 bg-green-500 w-3 h-3 rounded-full border-2 border-surface" />
                      </div>
                      <div>
                        <h3 className="font-sans font-bold text-white text-sm">L'abeille AI Assistant</h3>
                        <p className="text-[10px] text-primary flex items-center gap-1 font-mono uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                          Grounded • gemini-3.5-flash
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setChatMessages([{
                        role: 'assistant',
                        text: "Marhaban! I am your virtual confectionery concierge. Ask me anything about our Lebanese specialties, ingredients, allergens, or boutique locations!"
                      }])}
                      className="text-[10px] text-primary font-mono tracking-wider font-semibold border border-primary/20 hover:bg-primary/5 px-2.5 py-1 rounded cursor-pointer uppercase transition-colors"
                    >
                      Reset Log
                    </button>
                  </div>

                  {/* Messages container */}
                  <div className="p-4 flex-grow overflow-y-auto space-y-4 scrollbar-hide bg-[#131313]/60 flex flex-col">
                    {chatMessages.map((msg, i) => (
                      <div 
                        key={i}
                        className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}
                      >
                        <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs border ${msg.role === 'user' ? 'bg-[#5b403c]/20 border-primary-container text-primary' : 'bg-primary/10 border-primary text-primary'}`}>
                          {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                        </div>
                        <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${msg.role === 'user' ? 'bg-[#2a2a29] text-[#e5e2e1] rounded-tr-none border border-outline-variant/30' : 'bg-[#211a12] text-white rounded-tl-none border border-primary/15'}`}>
                          {msg.role === 'assistant' ? (
                            <div className="markdown-body space-y-2 text-[#d1c5b4] font-sans">
                              <Markdown>{msg.text}</Markdown>
                            </div>
                          ) : (
                            <p className="whitespace-pre-wrap font-sans">{msg.text}</p>
                          )}
                        </div>
                      </div>
                    ))}
                    {isChatLoading && (
                      <div className="flex gap-3 max-w-[85%] self-start">
                        <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs border bg-primary/10 border-primary text-primary animate-pulse">
                          <Sparkles className="w-4 h-4 animate-spin-slow" />
                        </div>
                        <div className="p-3 bg-[#211a12] rounded-2xl rounded-tl-none border border-primary/15 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce" />
                          <div className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce [animation-delay:0.2s]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Quick recommendation chips container */}
                  <div className="p-3 bg-surface-low border-t border-outline-variant/20 flex gap-2 overflow-x-auto scrollbar-hide whitespace-nowrap shrink-0">
                    {[
                      "Which sweets contain pistachio?",
                      "Are there gluten-free knefes?",
                      "Tell me about Chocolate Knefe",
                      "Tripoli store phone number?"
                    ].map((chip) => (
                      <button 
                        key={chip}
                        disabled={isChatLoading}
                        onClick={() => {
                          setChatInput(chip);
                        }}
                        className="text-[10px] bg-[#1a1a19] border border-outline-variant/50 text-[#d1c5b4] hover:text-primary hover:border-primary/40 rounded-full px-3 py-1.5 transition-all cursor-pointer font-sans disabled:opacity-50"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  {/* Chat input box */}
                  <form onSubmit={handleSendChatMessage} className="p-4 bg-surface-low border-t border-outline-variant/30 flex gap-2 shrink-0">
                    <input 
                      type="text"
                      required
                      disabled={isChatLoading}
                      placeholder="Ask the luxury virtual concierge..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-grow bg-[#131313] border border-outline-variant/40 rounded-lg py-2.5 px-4 text-xs font-sans text-white focus:outline-none focus:border-primary transition-all disabled:opacity-70"
                    />
                    <button 
                      type="submit"
                      disabled={isChatLoading || !chatInput.trim()}
                      className="bg-primary text-[#412d00] hover:bg-[#ffdea5] disabled:opacity-50 disabled:cursor-not-allowed p-2.5 rounded-lg font-sans font-bold flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>

                {/* Right side: Interactive REST API Sandbox Playground (col-span-12 lg:col-span-7) */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Endpoint specification cards list */}
                  <div className="bg-surface rounded-2xl border border-outline-variant/30 p-6 space-y-6 shadow-xl">
                    <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4 font-sans">
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">Active Endpoint Selector</h3>
                        <p className="text-[11px] text-[#9a8f80]">Select a REST resources routing to inspect payloads &amp; parameters</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold tracking-wider text-primary border border-primary/20 bg-primary/5 px-2.5 py-1 rounded">
                        HOST: PORT 3000
                      </span>
                    </div>

                    {/* Endpoint Selector Tabs */}
                    <div className="grid grid-cols-3 gap-2 font-sans">
                      {[
                        { id: 'chat', label: 'POST /api/chat', subtitle: 'AI Grounded Chat' },
                        { id: 'menu', label: 'GET /api/menu', subtitle: 'Fetch Sweet Portfolio' },
                        { id: 'boutiques', label: 'GET /api/boutiques', subtitle: 'Boutique Locations' }
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setApiEndpoint(item.id as any);
                            setApiResponseJson(null);
                          }}
                          className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${apiEndpoint === item.id ? 'border-primary bg-primary/5' : 'border-outline-variant/30 hover:border-outline-variant hover:bg-neutral-800/40'}`}
                        >
                          <span className={`text-[11px] font-mono font-bold block ${item.id === apiEndpoint ? 'text-primary' : 'text-[#e5e2e1]'}`}>{item.label}</span>
                          <span className="text-[9px] text-[#9a8f80] font-sans block mt-1">{item.subtitle}</span>
                        </button>
                      ))}
                    </div>

                    {/* Detailed documentation for selected endpoint */}
                    <div className="bg-[#131313] p-4 rounded-xl border border-outline-variant/20 space-y-3 font-sans text-xs">
                      {apiEndpoint === 'chat' && (
                        <>
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-green-400 font-bold uppercase text-[10px]">POST /api/chat</span>
                            <span className="text-[10px] text-[#9a8f80]">Grounded Virtual AI</span>
                          </div>
                          <p className="text-[#9a8f80] leading-relaxed">
                            Sends high-performance conversational vectors directly to <code className="font-mono text-primary text-[11px]">gemini-3.5-flash</code>. The model is system-primed with the whole L'abeille D'or catalog, prices, and locations.
                          </p>
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-mono font-semibold uppercase text-[#d1c5b4] block">Payload Schema (json):</span>
                            <pre className="font-mono text-[10px] text-primary bg-[#1a1a19] p-2.5 rounded border border-outline-variant/15">
{`{
  "message": "What signature sweets contain walnuts?"
}`}
                            </pre>
                          </div>
                        </>
                      )}

                      {apiEndpoint === 'menu' && (
                        <>
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-blue-400 font-bold uppercase text-[10px]">GET /api/menu</span>
                            <span className="text-[10px] text-[#9a8f80]">Artisanal Menu Portfolio</span>
                          </div>
                          <p className="text-[#9a8f80] leading-relaxed">
                            Retrieves the full array of premium pastry datasets including ingredients lists, prices (LBP), allergens, matching beverage pairs, tags, and cloud image assets.
                          </p>
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-mono font-semibold uppercase text-[#d1c5b4] block">Query Parameters:</span>
                            <span className="text-[#9a8f80]">None required. Returns <code className="font-mono text-primary text-[11px]">Product[]</code></span>
                          </div>
                        </>
                      )}

                      {apiEndpoint === 'boutiques' && (
                        <>
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-purple-400 font-bold uppercase text-[10px]">GET /api/boutiques</span>
                            <span className="text-[10px] text-[#9a8f80]">Geographic Retail Network</span>
                          </div>
                          <p className="text-[#9a8f80] leading-relaxed">
                            Retrieves geometric and physical branch details for physical stores across Lebanon (Ashrafieh, Downtown, Jounieh, Tripoli), supplying coordinates for Google Maps integration.
                          </p>
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-mono font-semibold uppercase text-[#d1c5b4] block">Query Parameters:</span>
                            <span className="text-[#9a8f80]">None required. Returns <code className="font-mono text-primary text-[11px]">Boutique[]</code></span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Act Playroom Button */}
                    <div className="flex justify-end pt-2">
                      <button 
                        onClick={() => handleTestEndpoint(apiEndpoint)}
                        disabled={isApiLoading}
                        className="w-full sm:w-auto py-3 px-8 bg-primary hover:bg-[#ffdea5] disabled:opacity-50 text-[#412d00] rounded-xl font-sans font-semibold text-xs uppercase tracking-wider transition-colors active:scale-95 cursor-pointer flex items-center justify-center gap-2.5 shadow-lg"
                      >
                        {isApiLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-[#412d00] border-t-transparent rounded-full animate-spin" />
                            Establishing Pipeline Connection...
                          </>
                        ) : (
                          <>
                            <Code className="w-4 h-4" />
                            Run Sandbox API Call
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Active response visual console log */}
                  <div className="bg-[#131313] rounded-2xl border border-outline-variant/35 overflow-hidden shadow-2xl">
                    {/* Console log header */}
                    <div className="px-5 py-3.5 bg-surface-low border-b border-outline-variant/20 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                          <span className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                        </div>
                        <span className="font-mono text-[10px] text-[#9a8f80] ml-2 tracking-wide block">
                          developer_console.log
                        </span>
                      </div>
                      <span className="text-[9px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded leading-none uppercase">
                        {isApiLoading ? "CONNECTING" : apiResponseJson ? "HTTP 200 OK" : "SESSION IDLE"}
                      </span>
                    </div>

                    {/* Console body */}
                    <div className="p-5 overflow-auto max-h-[280px] h-[280px] font-mono text-[11px] leading-relaxed text-[#d1c5b4] bg-[#0c0c0b]">
                      {isApiLoading ? (
                        <div className="flex flex-col items-center justify-center h-full space-y-2 text-[#9a8f80]">
                          <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          <p className="text-[10px] select-none">fetch("/api/{apiEndpoint}") in progress...</p>
                        </div>
                      ) : apiResponseJson ? (
                        <pre className="text-primary-container max-w-full">
                          {JSON.stringify(apiResponseJson, null, 2)}
                        </pre>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full space-y-2 text-center text-[#9a8f80] select-none">
                          <Code className="w-8 h-8 opacity-45 text-primary" />
                          <p className="text-[10px] max-w-xs leading-relaxed">
                            No response captured yet. Press <strong className="text-primary italic">"Run Sandbox API Call"</strong> to execute a genuine server-side fetch trigger and print live JSON return outputs!
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* H. SHOP OWNER LIVE DASHBOARD VIEW */}
          {activeScreen === 'owner' && (
            <motion.div 
              key="owner-dashboard-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-7xl mx-auto px-6 md:px-16 py-8 space-y-10"
            >
              {/* Header Title */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-outline-variant/20 pb-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#5b403c]/20 border border-[#5b403c]/35 text-primary text-[10px] font-sans font-bold uppercase tracking-widest">
                    <History className="w-3.5 h-3.5" />
                    Boutique Operations Hub
                  </div>
                  <h2 className="font-display text-3xl md:text-5xl font-bold text-[#e5e2e1]">
                    Store Owner Console
                  </h2>
                  <p className="text-xs text-[#9a8f80] font-sans">
                    Monitor live incoming orders, advance kitchen dispatch boards, and inspect customer metrics in real-time.
                  </p>
                </div>

                {/* Dashboard actions */}
                <div className="flex items-center gap-3 self-start md:self-center font-sans">
                  <span className="text-xs text-[#9a8f80] mr-1 hidden sm:inline">
                    Pipelined to server memo database
                  </span>
                  <button 
                    onClick={fetchOwnerOrders}
                    disabled={isOwnerOrdersLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-[#ffdea5] disabled:opacity-50 text-[#412d00] rounded-xl text-xs font-semibold uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
                  >
                    {isOwnerOrdersLoading ? (
                      <div className="w-3.5 h-3.5 border-2 border-[#412d00] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    )}
                    Live Sync
                  </button>
                </div>
              </div>

              {/* Stats Analytics Panel */}
              {(() => {
                const nonCancelledOrders = ownerOrders.filter(o => o.status !== 'Cancelled');
                const totalSales = nonCancelledOrders.reduce((sum, o) => sum + o.total, 0);
                const activeCount = nonCancelledOrders.filter(o => o.status !== 'Completed').length;
                const completedCount = nonCancelledOrders.filter(o => o.status === 'Completed').length;
                const avgValue = nonCancelledOrders.length ? Math.round(totalSales / nonCancelledOrders.length) : 0;

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Stat Card 1 */}
                    <div className="bg-[#1a1a19] rounded-xl p-5 border border-outline-variant/30 space-y-2 relative overflow-hidden shadow-md">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#9a8f80] font-sans font-medium uppercase tracking-wider">Gross Revenue</span>
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          <CheckCircle className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-2xl font-bold text-white font-mono">
                          LBP {totalSales.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-green-400 font-sans flex items-center gap-1">
                          ● Verified from digital checkouts
                        </p>
                      </div>
                    </div>

                    {/* Stat Card 2 */}
                    <div className="bg-[#1a1a19] rounded-xl p-5 border border-[#5b403c]/20 space-y-2 relative overflow-hidden shadow-md">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#9a8f80] font-sans font-medium uppercase tracking-wider">Active Confections</span>
                        <div className="w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center text-yellow-400">
                          <Clock className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-2xl font-bold text-white font-mono">
                          {activeCount} Orders
                        </p>
                        <p className="text-[10px] text-yellow-400 font-sans">
                          Awaiting kitchen or dispatch queue
                        </p>
                      </div>
                    </div>

                    {/* Stat Card 3 */}
                    <div className="bg-[#1a1a19] rounded-xl p-5 border border-[#5b403c]/20 space-y-2 relative overflow-hidden shadow-md">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#9a8f80] font-sans font-medium uppercase tracking-wider">Completed batches</span>
                        <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400">
                          <Check className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-2xl font-bold text-white font-mono">
                          {completedCount} Delivered
                        </p>
                        <p className="text-[10px] text-green-400 font-sans">
                          Fulfilled of limited batches
                        </p>
                      </div>
                    </div>

                    {/* Stat Card 4 */}
                    <div className="bg-[#1a1a19] rounded-xl p-5 border border-[#5b403c]/20 space-y-2 relative overflow-hidden shadow-md">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#9a8f80] font-sans font-medium uppercase tracking-wider">Average Ticket</span>
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                          <Coffee className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-2xl font-bold text-white font-mono">
                          LBP {avgValue.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-[#9a8f80] font-sans">
                          Across all custom configurations
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Order Filtering segment and Live Tracker Column */}
              <div className="space-y-6">
                {/* Tabs selection */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1a1a19] p-2 rounded-xl border border-outline-variant/30 font-sans">
                  <div className="flex flex-wrap gap-1">
                    {['All', 'Received', 'Preparing', 'Out for Delivery', 'Completed'].map((tab) => {
                      const count = tab === 'All' 
                        ? ownerOrders.filter(o => o.status !== 'Cancelled').length 
                        : ownerOrders.filter(o => o.status === tab).length;

                      return (
                        <button
                          key={tab}
                          onClick={() => setSelectedFilterStatus(tab)}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${selectedFilterStatus === tab ? 'bg-primary text-[#412d00] font-bold font-sans' : 'text-[#9a8f80] hover:text-white hover:bg-neutral-800/40'}`}
                        >
                          {tab}
                          <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-mono leading-none ${selectedFilterStatus === tab ? 'bg-[#412d00]/15 text-[#412d00]' : 'bg-[#131313] text-primary-container'}`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  
                  <div className="text-[10px] text-[#9a8f80] font-mono tracking-wider uppercase px-2">
                    {ownerOrders.filter(o => o.status !== 'Cancelled').length} records linked
                  </div>
                </div>

                {/* Orders listing content */}
                {isOwnerOrdersLoading && ownerOrders.length === 0 ? (
                  <div className="py-20 text-center space-y-4 bg-[#1a1a19] rounded-2xl border border-outline-variant/30 shadow-inner">
                    <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs text-[#9a8f80] font-sans">Connecting to Lebanese bakery pipeline &amp; order registries...</p>
                  </div>
                ) : (() => {
                  const filtered = ownerOrders.filter(o => {
                    if (o.status === 'Cancelled') return false;
                    if (selectedFilterStatus === 'All') return true;
                    return o.status === selectedFilterStatus;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="py-20 text-center space-y-4 bg-[#1a1a19] rounded-2xl border border-outline-variant/30 max-w-2xl mx-auto">
                        <History className="w-12 h-12 text-[#9a8f80]/30 mx-auto" />
                        <h4 className="font-display text-lg font-bold text-white">No active listings</h4>
                        <p className="text-xs text-[#9a8f80] max-w-sm mx-auto font-sans leading-relaxed">
                          We found no orders matching <strong className="text-primary">"{selectedFilterStatus}"</strong> right now. Try placing an order or switch status categories!
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 gap-6">
                      {filtered.map((order) => (
                        <motion.div 
                          key={order.id}
                          layout
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-[#1a1a19] rounded-2xl border border-outline-variant/30 p-6 space-y-6 shadow-xl relative overflow-hidden group hover:border-primary/25 transition-all"
                        >
                          {/* Order Card Header banner */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/20 pb-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono text-base font-bold text-primary">{order.id}</span>
                                <span className={`text-[10px] font-mono tracking-widest uppercase px-2.5 py-1 rounded font-bold ${
                                  order.status === 'Received' ? 'bg-red-400/10 text-red-400 border border-red-400/20' :
                                  order.status === 'Preparing' ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20' :
                                  order.status === 'Out for Delivery' ? 'bg-blue-400/10 text-blue-400 border border-blue-400/20' :
                                  'bg-green-500/15 text-green-400 border border-green-500/20'
                                }`}>
                                  {order.status}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#9a8f80] font-mono">
                                Registered at: {new Date(order.createdAt).toLocaleString()}
                              </p>
                            </div>

                            {/* Ticket Pricing total */}
                            <div className="text-left md:text-right font-sans">
                              <span className="text-[11px] font-sans text-[#9a8f80] uppercase tracking-wider block">Order Subtotal</span>
                              <span className="text-lg md:text-xl font-mono font-bold text-white">
                                LBP {order.total ? order.total.toLocaleString() : "0"}
                              </span>
                            </div>
                          </div>

                          {/* Order particulars split */}
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            
                            {/* Items particulars list (col-span-7) */}
                            <div className="lg:col-span-7 space-y-4">
                              <span className="text-[10px] uppercase font-bold tracking-widest text-[#9a8f80] block font-sans">
                                Items Selection List ({order.items.length})
                              </span>
                              
                              <div className="space-y-3 font-sans">
                                {order.items.map((item: any, i: number) => (
                                  <div 
                                    key={i}
                                    className="flex items-center justify-between bg-[#131313] p-3.5 rounded-xl border border-outline-variant/20 hover:bg-[#20201f]/30 transition-colors"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 rounded-lg bg-[#1a1a19] overflow-hidden shrink-0 flex items-center justify-center border border-outline-variant/30">
                                        {item.imageUrl ? (
                                          <img alt={item.name} className="w-full h-full object-cover" src={item.imageUrl} />
                                        ) : (
                                          <ShoppingBag className="w-5 h-5 text-primary" />
                                        )}
                                      </div>
                                      <div>
                                        <h5 className="font-sans font-bold text-white text-xs">{item.name}</h5>
                                        <p className="text-[10px] text-primary">{item.selectedOption || 'Standard Box'}</p>
                                      </div>
                                    </div>

                                    <div className="text-right font-mono text-xs">
                                      <span className="text-[#9a8f80] mr-2">x{item.quantity}</span>
                                      <span className="text-white font-bold">LBP {(item.price * item.quantity).toLocaleString()}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Delivery logistics and Status advance triggers (col-span-5) */}
                            <div className="lg:col-span-5 space-y-4 bg-[#131313]/50 p-4 rounded-xl border border-outline-variant/25">
                              <span className="text-[10px] uppercase font-bold tracking-widest text-[#9a8f80] block font-sans">
                                Logistics &amp; Customer Information
                              </span>

                              <div className="space-y-3 font-sans text-xs">
                                <div className="flex items-start gap-2 text-[#d1c5b4]">
                                  <User className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                  <div>
                                    <p className="font-bold text-white">Client Email</p>
                                    <p className="text-[#9a8f80] text-[11px] select-all font-mono">{order.userEmail}</p>
                                  </div>
                                </div>

                                <div className="flex items-start gap-2 text-[#d1c5b4]">
                                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                  <div>
                                    <p className="font-bold text-white">Delivery Coordinates</p>
                                    <p className="text-[#9a8f80] text-[11px] select-all leading-relaxed font-mono">{order.deliveryAddress}</p>
                                  </div>
                                </div>

                                <div className="flex items-start gap-2 text-[#d1c5b4]">
                                  <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                  <div>
                                    <p className="font-bold text-white">Recipients Phone Line</p>
                                    <p className="text-[#9a8f80] text-[11px] tracking-wider select-all font-mono">{order.deliveryPhone}</p>
                                  </div>
                                </div>

                                <div className="flex items-start gap-2 text-[#d1c5b4]">
                                  <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                  <div>
                                    <p className="font-bold text-white">Requested Handover window</p>
                                    <p className="text-primary text-[11px] font-medium font-mono">{order.scheduleDate} at {order.scheduleTime}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Kitchen dispatch workflows triggers */}
                              <div className="pt-4 border-t border-outline-variant/20 space-y-2.5">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-[#9a8f80] block font-sans">
                                  Pipeline Administration Actions
                                </span>

                                <div className="grid grid-cols-1 gap-2 font-sans text-[11px] font-semibold text-center">
                                  {order.status === 'Received' && (
                                    <div className="flex flex-col sm:flex-row gap-2">
                                      <button 
                                        onClick={() => handleUpdateOrderStatus(order.id, 'Preparing')}
                                        className="flex-1 py-2 px-3 bg-yellow-400 hover:bg-yellow-300 text-black rounded-lg cursor-pointer transition-all active:scale-97 uppercase tracking-wider font-bold"
                                      >
                                        Accept and Start Preparing
                                      </button>
                                      <button 
                                        onClick={() => handleDeleteOrder(order.id)}
                                        className="py-2 px-4 bg-red-500/15 hover:bg-red-500/35 text-red-200 border border-red-500/40 rounded-lg cursor-pointer transition-all active:scale-97 uppercase tracking-wider font-extrabold text-[10px]"
                                      >
                                        Delete Order
                                      </button>
                                    </div>
                                  )}

                                  {order.status === 'Preparing' && (
                                    <div className="flex flex-col sm:flex-row gap-2">
                                      <button 
                                        onClick={() => handleUpdateOrderStatus(order.id, 'Out for Delivery')}
                                        className="flex-1 py-2 px-3 bg-blue-500 hover:bg-blue-400 text-white rounded-lg cursor-pointer transition-all active:scale-97 uppercase tracking-wider font-bold"
                                      >
                                        Handover to Courier / Out for Delivery
                                      </button>
                                      <button 
                                        onClick={() => handleDeleteOrder(order.id)}
                                        className="py-2 px-4 bg-red-500/15 hover:bg-red-500/35 text-red-200 border border-red-500/40 rounded-lg cursor-pointer transition-all active:scale-97 uppercase tracking-wider font-extrabold text-[10px]"
                                      >
                                        Delete Order
                                      </button>
                                    </div>
                                  )}

                                  {order.status === 'Out for Delivery' && (
                                    <div className="flex flex-col sm:flex-row gap-2">
                                      <button 
                                        onClick={() => handleUpdateOrderStatus(order.id, 'Completed')}
                                        className="flex-1 py-2 px-3 bg-green-500 hover:bg-green-400 text-white rounded-lg cursor-pointer transition-all active:scale-97 uppercase tracking-wider font-bold"
                                      >
                                        Mark Order Fulfilled &amp; Archive
                                      </button>
                                      <button 
                                        onClick={() => handleDeleteOrder(order.id)}
                                        className="py-2 px-4 bg-red-500/15 hover:bg-red-500/35 text-red-200 border border-red-500/40 rounded-lg cursor-pointer transition-all active:scale-97 uppercase tracking-wider font-extrabold text-[10px]"
                                      >
                                        Delete Order
                                      </button>
                                    </div>
                                  )}

                                  {order.status === 'Completed' && (
                                    <div className="flex flex-col sm:flex-row gap-2">
                                      <div className="flex-1 py-2 px-3 bg-[#20201f] text-green-400 border border-green-500/25 rounded-lg flex items-center justify-center gap-1.5 select-none uppercase text-[10px] tracking-wider font-bold font-sans">
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        Assortment Fulfilled successfully
                                      </div>
                                      <button 
                                        onClick={() => handleDeleteOrder(order.id)}
                                        className="py-2 px-4 bg-red-500/15 hover:bg-red-500/35 text-red-200 border border-red-500/40 rounded-lg cursor-pointer transition-all active:scale-97 uppercase tracking-wider font-extrabold text-[10px]"
                                      >
                                        Delete Order Record
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>

                            </div>

                          </div>
                          
                        </motion.div>
                      ))}
                    </div>
                  );
                })()}

              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 4. Checkout Scheduling / Cart Drawer overlay (Right Sliding Panel) */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-50 backdrop-blur-xs"
              onClick={() => setIsCartOpen(false)}
            />
            <motion.section 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 z-55 flex flex-col bg-[#1a1a19] shadow-2xl h-full w-full md:w-[460px] border-l border-outline-variant/30"
            >
              {/* Header inside checkout/cart cabinet */}
              <div className="flex items-center justify-between p-6 border-b border-outline-variant/30">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-primary" />
                  <h3 className="font-display text-lg font-bold text-white">
                    Selection Bag
                  </h3>
                  <span className="bg-primary/20 text-primary text-[10px] font-sans font-bold px-2 rounded-full">
                    {cartItemCount} items
                  </span>
                </div>
                <button 
                  className="p-1.5 hover:bg-neutral-800 transition-colors rounded-full"
                  onClick={() => setIsCartOpen(false)}
                >
                  <X className="w-5 h-5 text-primary" />
                </button>
              </div>

              {/* Selection items listings inside drawer */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                {cart.length === 0 ? (
                  <div className="text-center py-20 space-y-4">
                    <ShoppingBag className="w-12 h-12 text-[#9a8f80]/40 mx-auto" />
                    <p className="text-xs text-[#9a8f80] font-sans">
                      Your selection bag is empty. Explore our signature pastries to add delicacies!
                    </p>
                    <button 
                      onClick={() => changeScreen('menu')}
                      className="bg-primary hover:bg-[#ffdea5] text-[#412d00] py-2 px-6 rounded-lg text-xs font-sans font-semibold uppercase tracking-wider transition-colors active:scale-95 cursor-pointer"
                    >
                      Browse Menu
                    </button>
                  </div>
                ) : (
                  <>
                    {/* List */}
                    <div className="space-y-4">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-primary block border-b border-outline-variant/20 pb-2">
                        Selected Specialties
                      </span>
                      
                      {cart.map((item, index) => (
                        <div 
                          key={item.product.id + '-' + index}
                          className="bg-surface-low p-4 rounded-xl border border-outline-variant/20 space-y-3 relative overflow-hidden"
                        >
                          <div className="flex gap-4">
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-neutral-900 shrink-0">
                              <img 
                                alt={item.product.name} 
                                className="w-full h-full object-cover"
                                src={item.product.imageUrl} 
                              />
                            </div>
                            <div className="flex-1 min-w-0 space-y-0.5 font-sans">
                              <div className="flex justify-between items-start gap-2">
                                <h4 className="font-display text-sm font-semibold text-white truncate leading-snug">
                                  {item.product.name}
                                </h4>
                                <button 
                                  onClick={() => removeFromCart(item.product.id)}
                                  className="text-[#9a8f80]/80 hover:text-primary transition-colors cursor-pointer"
                                  title="Remove item"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                              <p className="text-[10px] text-[#9a8f80]">
                                {item.selectedOption || "Standard Format"}
                              </p>
                              <p className="text-xs text-primary font-bold pt-1">
                                LBP {item.product.price.toLocaleString()}
                              </p>
                            </div>
                          </div>

                          {/* Item quantity controllers inside card */}
                          <div className="flex items-center justify-between pt-2.5 border-t border-outline-variant/25">
                            <span className="text-[10px] text-[#9a8f80] font-sans">Modify count</span>
                            <div className="flex items-center space-x-3 bg-surface border border-outline-variant/20 px-2 py-0.5 rounded-full">
                              <button 
                                className="text-primary hover:text-white p-1 rounded-full transition-colors font-bold disabled:opacity-40"
                                onClick={() => updateCartQty(item.product.id, -1)}
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-sans text-xs font-semibold text-white text-center w-4">
                                {item.quantity}
                              </span>
                              <button 
                                className="text-primary hover:text-white p-1 rounded-full transition-colors font-bold"
                                onClick={() => updateCartQty(item.product.id, 1)}
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Delivery / Booking details Scheduler */}
                    <form onSubmit={handleScheduleDelivery} className="space-y-4 pt-4 border-t border-outline-variant/30">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-primary block border-b border-outline-variant/20 pb-2">
                        Delivery &amp; scheduling details
                      </span>

                      <div className="space-y-3 font-sans text-xs">
                        <div className="space-y-1">
                          <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">
                            Delivery Courier Address
                          </label>
                          <input 
                            type="text"
                            required
                            placeholder="Enter street name, building number, city..."
                            value={deliveryAddress}
                            onChange={(e) => setDeliveryAddress(e.target.value)}
                            className="w-full bg-[#131313] border border-outline-variant/35 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">
                            Contact Phone
                          </label>
                          <input 
                            type="tel"
                            required
                            placeholder="+961 70 123 456"
                            value={deliveryPhone}
                            onChange={(e) => setDeliveryPhone(e.target.value)}
                            className="w-full bg-[#131313] border border-outline-variant/35 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">
                              Schedule Date
                            </label>
                            <input 
                              type="text"
                              value={deliveryScheduleDate}
                              onChange={(e) => setDeliveryScheduleDate(e.target.value)}
                              placeholder="25-05-2026"
                              className="w-full bg-[#131313] border border-outline-variant/35 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">
                              Dispatch Time
                            </label>
                            <input 
                              type="text"
                              value={deliveryScheduleTime}
                              onChange={(e) => setDeliveryScheduleTime(e.target.value)}
                              placeholder="ASAP (45-60 mins)"
                              className="w-full bg-[#131313] border border-outline-variant/35 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all"
                            />
                          </div>
                        </div>
                      </div>
                    </form>
                  </>
                )}
              </div>

              {/* Sticky bottom checkout calculations */}
              {cart.length > 0 && (
                <div className="p-6 bg-surface border-t border-outline-variant/30 space-y-4">
                  {currentUser ? (
                    <>
                      <div className="space-y-2 font-sans text-xs">
                        <div className="flex justify-between text-[#9a8f80]">
                          <span>Selection Subtotal</span>
                          <span>LBP {cartSubtotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-[#9a8f80]">
                          <span>Courier Delivery Fee</span>
                          <span>LBP {deliveryFee.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-white font-bold pt-2 border-t border-outline-variant/20 text-sm">
                          <span>Total Invoice</span>
                          <span className="text-primary font-display text-base font-bold">
                            LBP {cartTotal.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <button 
                        onClick={() => handleScheduleDelivery()}
                        disabled={isCheckingOut || !deliveryAddress || !deliveryPhone}
                        className="w-full py-4 bg-primary hover:bg-[#ffdea5] text-[#412d00] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-sans font-semibold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 active:scale-95 cursor-pointer shadow-lg"
                      >
                        {isCheckingOut ? (
                          <>
                            <div className="w-4.5 h-4.5 border-2 border-[#412d00] border-t-transparent rounded-full animate-spin" />
                            Awaiting dispatch...
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            Place Schedule Order
                          </>
                        )}
                      </button>
                      
                      {!deliveryAddress || !deliveryPhone ? (
                        <p className="text-[10px] text-center text-[#9a8f80]/80">
                          Please enter your shipping address and phone number to finalize order placement.
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <div className="bg-[#131313] p-5 rounded-xl border border-outline-variant/20 text-center space-y-3 font-sans text-xs">
                      <LockIcon className="w-7 h-7 text-primary mx-auto animate-pulse" />
                      <div className="space-y-1 text-center">
                        <p className="font-bold text-white text-sm">Prestige Credentials Required</p>
                        <p className="text-[10.5px] text-[#9a8f80] leading-relaxed">
                          Guests are welcome to view delicacies. Finalizing orders requires a registered account for live status tracking.
                        </p>
                      </div>
                      <button 
                        onClick={() => {
                          setIsCartOpen(false);
                          changeScreen('profile');
                        }}
                        className="w-full py-2.5 bg-primary hover:bg-[#ffdea5] text-[#412d00] rounded-lg font-semibold uppercase tracking-wider transition-colors cursor-pointer text-xs flex items-center justify-center gap-1.5"
                      >
                        <User className="w-4 h-4" />
                        Sign In to Order
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.section>
          </>
        )}
      </AnimatePresence>

      {/* 5. Mobile Bottom Navigation bar (Visible only in small viewports) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-4 pb-4 pt-2 bg-[#1a1a19]/95 backdrop-blur-md border-t border-outline-variant/20 shadow-xl rounded-t-xl">
        <button 
          onClick={() => changeScreen('home')}
          className={`flex flex-col items-center justify-center p-2 transition-transform cursor-pointer ${activeScreen === 'home' ? 'text-primary scale-102 font-bold' : 'text-[#9a8f80]'}`}
        >
          <History className="w-5 h-5 mb-1" />
          <span className="text-[9px] uppercase tracking-wider select-none">Home</span>
        </button>
        <button 
          onClick={() => changeScreen('menu')}
          className={`flex flex-col items-center justify-center p-2 transition-transform cursor-pointer ${activeScreen === 'menu' ? 'text-primary scale-102 font-bold' : 'text-[#9a8f80]'}`}
        >
          <Sparkles className="w-5 h-5 mb-1" />
          <span className="text-[9px] uppercase tracking-wider select-none">Menu</span>
        </button>
        <button 
          onClick={() => changeScreen('locations')}
          className={`flex flex-col items-center justify-center p-2 transition-transform cursor-pointer ${activeScreen === 'locations' ? 'text-primary scale-102 font-bold' : 'text-[#9a8f80]'}`}
        >
          <MapPin className="w-5 h-5 mb-1" />
          <span className="text-[9px] uppercase tracking-wider select-none">Boutiques</span>
        </button>
        <button 
          onClick={() => changeScreen('profile')}
          className={`flex flex-col items-center justify-center p-2 transition-transform cursor-pointer ${activeScreen === 'profile' ? 'text-primary scale-102 font-bold' : 'text-[#9a8f80]'}`}
        >
          <User className="w-5 h-5 mb-1" />
          <span className="text-[9px] uppercase tracking-wider select-none">{currentUser ? 'Profile' : 'Sign In'}</span>
        </button>
      </nav>

      {/* 6. Desktop Premium Footer */}
      <footer className="bg-[#1a1a19] border-t border-outline-variant/20 pt-16 pb-8 hidden md:block mt-32">
        <div className="max-w-7xl mx-auto px-16 grid grid-cols-4 gap-8">
          <div className="col-span-1 space-y-4">
            <h2 className="font-display text-xl font-bold text-primary tracking-wide cursor-pointer" onClick={() => changeScreen('home')}>
              L'abeille D'or
            </h2>
            <p className="font-sans text-xs text-[#9a8f80] leading-relaxed">
              The undisputed Golden Standard of Lebanese Pastries since 1951. Blending vintage artisanal baker secrets with modern culinary standards.
            </p>
            <div className="flex gap-2.5 pt-2">
              <a href="#" className="w-8 h-8 rounded-full bg-[#131313] hover:bg-primary hover:text-[#412d00] border border-outline-variant/50 flex items-center justify-center text-primary text-xs transition-all"><Mail className="w-4 h-4" /></a>
              <a href="#" className="w-8 h-8 rounded-full bg-[#131313] hover:bg-primary hover:text-[#412d00] border border-outline-variant/50 flex items-center justify-center text-primary text-xs transition-all"><MapPin className="w-4 h-4" /></a>
              <a href="#" className="w-8 h-8 rounded-full bg-[#131313] hover:bg-primary hover:text-[#412d00] border border-outline-variant/50 flex items-center justify-center text-primary text-xs transition-all"><Phone className="w-4 h-4" /></a>
            </div>
          </div>

          <div className="col-span-1 space-y-4 font-sans text-xs">
            <h4 className="text-[#e5e2e1] uppercase tracking-widest font-bold text-[10px]">
              Signature Varieties
            </h4>
            <ul className="space-y-2 text-[#9a8f80]">
              <li><button onClick={() => navigateToProduct('baklava-royale')} className="hover:text-primary transition-colors cursor-pointer text-left">Traditional Baklava Royale</button></li>
              <li><button onClick={() => navigateToProduct('chocolate-knefe')} className="hover:text-primary transition-colors cursor-pointer text-left">Chocolate Ganache Knefeh</button></li>
              <li><button onClick={() => navigateToProduct('knefeh-cheese')} className="hover:text-primary transition-colors cursor-pointer text-left">Heritage Stretchy Cheese Knefe</button></li>
              <li><button onClick={() => navigateToProduct('maamoul-selection')} className="hover:text-primary transition-colors cursor-pointer text-left">Molded Date &amp; Nut Maamouls</button></li>
            </ul>
          </div>

          <div className="col-span-1 space-y-4 font-sans text-xs">
            <h4 className="text-[#e5e2e1] uppercase tracking-widest font-bold text-[10px]">
              Our Company
            </h4>
            <ul className="space-y-2 text-[#9a8f80]">
              <li><button onClick={() => setIsHeritageModalOpen(true)} className="hover:text-primary transition-colors text-left cursor-pointer">Heritage Timeline since 1951</button></li>
              <li><button onClick={() => changeScreen('locations')} className="hover:text-primary transition-colors text-left cursor-pointer">Lebanon Boutique Locations</button></li>
              <li><button onClick={() => changeScreen('profile')} className="hover:text-primary transition-colors text-left cursor-pointer">{currentUser ? "My Confectionery Profile" : "Prestige Club Login"}</button></li>
              <li><a href="#" className="hover:text-primary transition-colors text-left cursor-pointer">Allergen Safety Charter</a></li>
            </ul>
          </div>

          <div className="col-span-1 space-y-4 font-sans text-xs">
            <h4 className="text-[#e5e2e1] uppercase tracking-widest font-bold text-[10px]">
              The Golden Newsletter
            </h4>
            <p className="text-[#9a8f80] leading-relaxed">
              Register your email below to receive notifications of limited seasonal batches.
            </p>
            <div className="flex gap-1.5 pt-1">
              <input 
                type="email" 
                placeholder="Ex. customer@lebanon.com" 
                className="bg-[#131313] border border-outline-variant/60 rounded p-2 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary flex-grow font-sans"
              />
              <button 
                onClick={() => alert('Warm welcome! You are now subscribed to L\'abeille D\'or Golden circle.')}
                className="bg-primary text-[#412d00] hover:bg-[#ffdea5] px-4 rounded text-xs font-semibold cursor-pointer"
              >
                Send
              </button>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-6 max-w-7xl mx-auto px-16 border-t border-outline-variant/20 flex flex-col sm:flex-row justify-between items-center text-[10px] text-[#9a8f80] font-sans">
          <span>© 2026 L'abeille D'or. All rights reserved. Registered under Lebanese confectionery code.</span>
          <div className="flex gap-6 mt-3 sm:mt-0">
            <a href="#" className="hover:text-primary">Privacy Policy</a>
            <a href="#" className="hover:text-primary">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* 7. Appointment Booking Modal Popup */}
      <AnimatePresence>
        {isBookingModalOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black"
              onClick={() => setIsBookingModalOpen(false)}
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1a1a19] border border-primary/25 rounded-2xl max-w-md w-full p-6 space-y-6 relative z-10 shadow-2xl"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-display text-lg font-bold text-primary">
                    Book Gift Consultation
                  </h3>
                  <p className="text-[11px] text-[#9a8f80] font-sans">
                    With L'abeille D'or Concierge at {bookingBoutique?.name}
                  </p>
                </div>
                <button 
                  onClick={() => setIsBookingModalOpen(false)}
                  className="p-1 hover:bg-neutral-800 rounded-full"
                >
                  <X className="w-5 h-5 text-[#9a8f80]" />
                </button>
              </div>

              {bookingSuccess ? (
                <div className="text-center py-10 space-y-4 font-sans max-w-sm mx-auto">
                  <div className="w-14 h-14 bg-primary/20 text-primary flex items-center justify-center rounded-full mx-auto">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h4 className="font-display font-semibold text-white">Consultation Reserved!</h4>
                  <p className="text-xs text-[#d1c5b4] leading-relaxed">
                    Our luxury confectionery coordinator will call you back shortly within 2 hours to confirm your private tasting slot. Bring your QR Loyalty scanner.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBookConsultation} className="space-y-4 font-sans text-xs">
                  <div className="space-y-1">
                    <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">Your Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex. J. Attieh" 
                      value={bookingName}
                      onChange={(e) => setBookingName(e.target.value)}
                      className="w-full bg-[#131313] border border-outline-variant/40 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">Contact Phone</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="+961 70 123 456" 
                      className="w-full bg-[#131313] border border-outline-variant/40 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">Desired Date</label>
                      <input 
                        type="date" 
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-[#131313] border border-outline-variant/40 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">Preferred Hour</label>
                      <select 
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full bg-[#131313] border border-outline-variant/40 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary"
                      >
                        <option value="12:00">12:00 PM</option>
                        <option value="14:00">02:00 PM</option>
                        <option value="16:00">04:00 PM</option>
                        <option value="18:00">06:00 PM</option>
                        <option value="20:00">08:00 PM</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px]">Party size (Tasting attendees)</label>
                    <select 
                      value={bookingPeople}
                      onChange={(e) => setBookingPeople(e.target.value)}
                      className="w-full bg-[#131313] border border-outline-variant/40 rounded-lg p-2.5 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary"
                    >
                      <option value="1">1 Person (Private Assessment)</option>
                      <option value="2">2 Persons (Recommended pairing couple)</option>
                      <option value="4">4 Persons (Corporate panel tasting)</option>
                      <option value="6">6+ Persons (Family ceremony block)</option>
                    </select>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3.5 bg-primary text-[#412d00] hover:bg-[#ffdea5] transition-colors rounded-lg font-semibold text-xs tracking-wider uppercase pt-2 active:scale-95 cursor-pointer shadow-lg mt-3"
                  >
                    Confirm Booking Reservation
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 8. Order Placement Completed Modal Popup */}
      <AnimatePresence>
        {orderCompletedModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black"
              onClick={() => setOrderCompletedModal(false)}
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1a1a19] border-2 border-primary/40 rounded-2xl max-w-md w-full p-6 md:p-8 space-y-6 relative z-10 text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-primary/20 text-primary flex items-center justify-center rounded-full mx-auto relative border border-primary/30">
                <CheckCircle className="w-10 h-10 animate-scale" />
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-xl md:text-2xl font-bold text-white">
                  Gold Order Scheduled!
                </h3>
                <span className="text-primary font-mono text-xs tracking-wider font-bold block">
                  {lastOrderDetails?.id}
                </span>
                <p className="text-xs text-[#d1c5b4] leading-relaxed font-sans pt-1">
                  We have received your requested checkout delivery plan. Our priority dispatch courier is preparing the freshly customized warm boxes.
                </p>
              </div>

              {/* Order total info banner */}
              <div className="bg-[#131313] p-4 rounded-xl border border-outline-variant/30 space-y-1.5 text-xs font-sans">
                <div className="flex justify-between text-[#9a8f80]">
                  <span>Courier ETA</span>
                  <span className="text-green-400 font-bold">45-60 minutes</span>
                </div>
                <div className="flex justify-between text-[#9a8f80]">
                  <span>Priority Total Due</span>
                  <span className="text-primary font-bold">LBP {lastOrderDetails?.total.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 font-sans text-xs">
                <button 
                  onClick={() => {
                    setOrderCompletedModal(false);
                    changeScreen('profile');
                  }}
                  className="w-full py-3 bg-primary text-[#412d00] hover:bg-[#ffdea5] rounded-lg font-semibold uppercase tracking-wider transition-colors active:scale-95 cursor-pointer"
                >
                  View Order Loyalty Record
                </button>
                <button 
                  onClick={() => setOrderCompletedModal(false)}
                  className="w-full py-3 bg-transparent border border-outline-variant text-[#d1c5b4] hover:bg-neutral-800 rounded-lg transition-colors active:scale-95 cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 9. Heritage Timeline Details Modal Pop-up */}
      <AnimatePresence>
        {isHeritageModalOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black"
              onClick={() => setIsHeritageModalOpen(false)}
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1a1a19] border border-primary/25 rounded-2xl max-w-2xl w-full p-6 md:p-8 space-y-6 relative z-10 shadow-2xl h-[85vh] overflow-y-auto scrollbar-hide"
            >
              <div className="flex justify-between items-start border-b border-outline-variant/30 pb-4">
                <div className="space-y-1">
                  <span className="text-primary font-sans text-[10px] uppercase tracking-widest font-bold">
                    Est. 1951 Beirut
                  </span>
                  <h3 className="font-display text-xl md:text-2xl font-bold text-white">
                    The Chronicles of L'abeille D'or
                  </h3>
                </div>
                <button 
                  onClick={() => setIsHeritageModalOpen(false)}
                  className="p-1 hover:bg-neutral-800 rounded-full"
                >
                  <X className="w-5 h-5 text-primary" />
                </button>
              </div>

              {/* Timeline content */}
              <div className="space-y-8 text-xs font-sans">
                <p className="text-[#d1c5b4] leading-relaxed italic max-w-xl text-center mx-auto">
                  "Sweets are not mere pastries; they are precious memories of celebration, crystallized under gold honey."
                </p>

                <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1px] before:bg-primary/20">
                  <div className="relative pl-10 space-y-1">
                    <div className="absolute left-2.5 top-1.5 w-2 h-2 rounded-full bg-primary -translate-x-1/2 outline outline-2 outline-offset-2 outline-[#1a1a19]" />
                    <span className="text-primary font-bold">1951 • The Genesis</span>
                    <p className="text-[#9a8f80] leading-relaxed">
                      L'abeille D'or was founded inside a small stone kitchen in Mount Lebanon, utilizing secret recipes passed down through ancestral lines. Warm Akkawi cheese pastries quickly drew visitors from Tripoli to Sidon.
                    </p>
                  </div>

                  <div className="relative pl-10 space-y-1">
                    <div className="absolute left-2.5 top-1.5 w-2 h-2 rounded-full bg-primary -translate-x-1/2 outline outline-2 outline-offset-2 outline-[#1a1a19]" />
                    <span className="text-primary font-bold">1974 • The Royal Baklava</span>
                    <p className="text-[#9a8f80] leading-relaxed">
                      With the introduction of the "Baklava Royale," utilizing highly curated butter lipids and North Lebanese pistachios, L'abeille D'or became the chosen caterer of presidential banquets and state events in Beirut.
                    </p>
                  </div>

                  <div className="relative pl-10 space-y-1">
                    <div className="absolute left-2.5 top-1.5 w-2 h-2 rounded-full bg-primary -translate-x-1/2 outline outline-2 outline-offset-2 outline-[#1a1a19]" />
                    <span className="text-primary font-bold">2005 • The Midnight Luxe Movement</span>
                    <p className="text-[#9a8f80] leading-relaxed">
                      L'abeille D'or reimagined the pastry experience for contemporary patrons, pioneering full-standing boutique layouts that treat confections like fine high-end jewelry boxes.
                    </p>
                  </div>

                  <div className="relative pl-10 space-y-1">
                    <div className="absolute left-2.5 top-1.5 w-2 h-2 rounded-full bg-primary -translate-x-1/2 outline outline-2 outline-offset-2 outline-[#1a1a19]" />
                    <span className="text-primary font-bold">Present Day • Reimagining Knefe</span>
                    <p className="text-[#9a8f80] leading-relaxed">
                      Today, confections like the *Chocolate Ganache Knefe* merge centuries of stretchy Akkawi tradition with decadent Belgian chocolate, defining modern luxurious gastronomy.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/30 flex justify-end">
                <button 
                  onClick={() => setIsHeritageModalOpen(false)}
                  className="py-2.5 px-6 bg-primary hover:bg-[#ffdea5] text-[#412d00] rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Close Timeline
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 10. Gated Authentication Required Modal Pop-up */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black animate-fade-in"
              onClick={() => {
                setIsAuthModalOpen(false);
                setPendingAction(null);
                setAuthError(null);
              }}
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1a1a19] border border-primary/25 rounded-2xl max-w-md w-full p-6 md:p-8 space-y-5 relative z-10 shadow-2xl overflow-y-auto scrollbar-hide"
            >
              <div className="flex justify-between items-start border-b border-outline-variant/30 pb-3">
                <div className="space-y-1">
                  <span className="text-primary font-sans text-[10px] uppercase tracking-widest font-bold">
                    PRESTIGE MEMBERSHIP REQUIRED
                  </span>
                  <h3 className="font-display text-lg md:text-xl font-bold text-white">
                    Access Patron Lounge
                  </h3>
                </div>
                <button 
                  onClick={() => {
                    setIsAuthModalOpen(false);
                    setPendingAction(null);
                    setAuthError(null);
                  }}
                  className="p-1 hover:bg-neutral-800 rounded-full"
                >
                  <X className="w-5 h-5 text-primary" />
                </button>
              </div>

              <p className="font-sans text-xs text-[#9a8f80] leading-relaxed">
                To coordinate custom box configurations, dispatch warm courier deliverings, or schedule consultations, please authenticate your Prestige status below.
              </p>

              {/* Role Tab Selector */}
              <div className="grid grid-cols-2 bg-[#131313] p-1 rounded-xl border border-outline-variant/20 font-sans font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('customer');
                    setAuthError(null);
                    setIsSigningUp(false);
                  }}
                  className={`py-2 px-3 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                    authMode === 'customer' 
                      ? 'bg-primary text-[#412d00] font-extrabold shadow-md' 
                      : 'text-[#9a8f80] hover:text-white font-medium'
                  }`}
                >
                  Honored Patron
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('owner');
                    setAuthError(null);
                    setIsSigningUp(false);
                  }}
                  className={`py-2 px-3 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                    authMode === 'owner' 
                      ? 'bg-[#5b403c] text-primary font-extrabold shadow-md' 
                      : 'text-[#9a8f80] hover:text-white font-medium'
                  }`}
                >
                  Boutique Owner
                </button>
              </div>

              {/* Errors */}
              {authError && (
                <div className="p-2.5 bg-red-400/10 border border-red-400/20 text-red-400 text-xs rounded-lg font-sans text-center">
                  {authError}
                </div>
              )}

              {/* Form */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!authEmail) {
                    setAuthError("Email is required.");
                    return;
                  }
                  if ((isSigningUp || authMode === 'customer') && !authName) {
                    setAuthError("Please specify your name.");
                    return;
                  }
                  handleLogin(authName || "Honored Patron", authEmail);
                }}
                className="space-y-3.5 font-sans text-xs"
              >
                {(isSigningUp || authMode === 'customer') && (
                  <div className="space-y-1">
                    <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px] font-semibold">
                      Your Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 w-4 h-4 text-[#9a8f80]" />
                      <input 
                        type="text" 
                        required={isSigningUp || authMode === 'customer'}
                        placeholder="Ex. Elias Jalloul"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full bg-[#131313] border border-outline-variant/30 rounded-lg p-2.5 pl-9 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all font-sans"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px] font-semibold">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-[#9a8f80]" />
                    <input 
                      type="email" 
                      required
                      placeholder={authMode === 'owner' ? "owner@gmail.com" : "customer@lebanon.com"}
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full bg-[#131313] border border-outline-variant/30 rounded-lg p-2.5 pl-9 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[#9a8f80] uppercase tracking-wide block text-[10px] font-semibold">
                    Password
                  </label>
                  <div className="relative">
                    <LockIcon className="absolute left-3 top-2.5 w-4 h-4 text-[#9a8f80]" />
                    <input 
                      type="password" 
                      required
                      placeholder="••••••••"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full bg-[#131313] border border-outline-variant/30 rounded-lg p-2.5 pl-9 text-xs text-[#e5e2e1] focus:outline-none focus:border-primary transition-all font-sans"
                    />
                  </div>
                </div>

                {/* Submit */}
                <button 
                  type="submit"
                  className="w-full py-2.5 bg-primary hover:bg-[#ffdea5] text-[#412d00] rounded-xl font-bold uppercase tracking-wider transition-all mt-3 cursor-pointer text-center text-[11px] shadow-md transition-all active:scale-97"
                >
                  {isSigningUp ? "Create Prestige Account" : authMode === 'owner' ? "Access Owner Dashboard" : "Access Prestige Room"}
                </button>
              </form>

              {/* Switch trigger if not owner */}
              {authMode === 'customer' && (
                <div className="text-center pt-1.5 border-t border-outline-variant/15">
                  <button 
                    onClick={() => {
                      setIsSigningUp(!isSigningUp);
                      setAuthError(null);
                    }}
                    className="text-xs text-primary hover:underline font-sans cursor-pointer"
                  >
                    {isSigningUp 
                      ? "Already have an account? Sign In" 
                      : "New to L'abeille D'or? Create an Account"}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 11. Custom Confirm Suppress Modal */}
      <AnimatePresence>
        {deletingOrderId && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black"
              onClick={() => setDeletingOrderId(null)}
            />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1a1a19] border border-red-500/30 rounded-2xl max-w-sm w-full p-6 relative z-10 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3 border-b border-outline-variant/30 pb-3">
                <div className="p-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-red-400 font-sans text-[10px] uppercase tracking-widest font-bold block">
                    System Administration
                  </span>
                  <h3 className="font-display text-base font-bold text-white">
                    Confirm Order Deletion
                  </h3>
                </div>
              </div>

              <p className="font-sans text-xs text-[#9a8f80] leading-relaxed">
                Are you absolutely sure you want to permanently delete order <span className="font-mono text-white font-semibold">{deletingOrderId}</span>? This action cannot be undone and will purge the record from live databases.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 font-sans text-xs">
                <button 
                  onClick={() => setDeletingOrderId(null)}
                  className="py-2.5 bg-neutral-800 hover:bg-neutral-700 text-[#e5e2e1] border border-neutral-700 rounded-xl font-semibold transition-all cursor-pointer text-center active:scale-97"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDeleteOrder}
                  className="py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition-all cursor-pointer text-center active:scale-97"
                >
                  Delete Record
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
