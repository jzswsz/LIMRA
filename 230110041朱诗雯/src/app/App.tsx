import { useState } from 'react';
import { Phone, User, Hash, Trophy, ShoppingCart, Award, UserCircle, ChevronRight, Plus, Minus, MapPin, Package, Clock, X, Check } from 'lucide-react';

type PageMode = 'login' | 'register' | 'verifying' | 'verifyFailed' | 'confirmInfo' | 'bindPhone' | 'home' | 'productDetail' | 'cart' | 'checkout' | 'payment' | 'paymentSuccess' | 'myAwards' | 'profile' | 'myInfo' | 'myAddress' | 'addressEdit' | 'myOrders' | 'orderDetail';
type AwardType = 'IQA' | 'IAP' | 'IQMA';
type ProductType = 'certificate' | 'medal';
type AwardLevel = '银' | '金' | '铂金';

interface CartItem {
  id: string;
  awardType: AwardType;
  productType: ProductType;
  level: AwardLevel;
  certificateIncluded: boolean;
  stampIncluded: boolean;
  medalIncluded: boolean;
  badgeIncluded: boolean;
  price: number;
}

interface Address {
  id: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: boolean;
}

interface Order {
  id: string;
  items: CartItem[];
  totalPrice: number;
  status: '待付款' | '待发货' | '已发货' | '已关闭';
  createdAt: Date;
  address?: Address;
  trackingNumber?: string;
}

// Unified Header Component
const Header = () => {
  return (
    <div className="relative text-center pt-16 pb-12 px-6 overflow-hidden">
      {/* Background Curve */}
      <div
        className="absolute top-0 right-0 w-[600px] h-[600px] opacity-20 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at top right, #D4AF37 0%, transparent 70%)',
          transform: 'translate(30%, -20%)',
        }}
      />

      {/* Trophy Icon */}
      <div className="relative inline-flex items-center justify-center mb-6">
        <div className="relative">
          <Trophy
            size={64}
            style={{
              color: '#D4AF37',
              filter: 'drop-shadow(0 4px 8px rgba(212, 175, 55, 0.3))',
              strokeWidth: 1.5,
            }}
          />
        </div>
      </div>

      {/* Brand Name - Serif Font */}
      <h1
        className="text-4xl mb-3 relative"
        style={{
          color: '#1A2A4F',
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontWeight: 700,
          letterSpacing: '1px',
        }}
      >
        LIMRA
      </h1>

      {/* Subtitle - Sans-serif */}
      <p
        className="text-sm relative"
        style={{
          color: '#6B7280',
          fontFamily: 'PingFang SC, Inter, sans-serif',
          fontWeight: 400,
          letterSpacing: '0.5px',
        }}
      >
        荣誉奖项个人申请系统
      </p>
    </div>
  );
};

export default function App() {
  const [mode, setMode] = useState<PageMode>('login');
  const [loading, setLoading] = useState(false);

  // Login state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Register state
  const [name, setName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [company, setCompany] = useState('');
  const [branch, setBranch] = useState('');
  const [yearsOfAward, setYearsOfAward] = useState('');

  // User eligible awards (mock data)
  const [eligibleAwards] = useState<{ type: AwardType; level: AwardLevel }[]>([
    { type: 'IQA', level: '金' },
    { type: 'IAP', level: '银' },
    { type: 'IQMA', level: '铂金' },
  ]);

  // Cart & Orders
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isEditingCart, setIsEditingCart] = useState(false);
  const [selectedCartItems, setSelectedCartItems] = useState<string[]>([]);
  const [checkedCartItems, setCheckedCartItems] = useState<string[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [registeredPhones, setRegisteredPhones] = useState<string[]>([]);
  const [orderFilter, setOrderFilter] = useState<'全部' | '待付款' | '待发货' | '已发货'>('全部');

  // Current product detail
  const [currentProduct, setCurrentProduct] = useState<{ awardType: AwardType; productType: ProductType } | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<AwardLevel>('金');
  const [selectedItems, setSelectedItems] = useState({ certificate: false, stamp: false, medal: false, badge: false });

  // Current order detail
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  // Address form state
  const [addressForm, setAddressForm] = useState({
    name: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail: '',
  });

  const handleGetVerificationCode = () => {
    if (!phoneNumber) return;
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleLogin = () => {
    if (!phoneNumber || !verificationCode || !agreedToTerms) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (!registeredPhones.includes(phoneNumber)) {
        alert('您的手机尚未绑定，请前往注册');
      } else {
        setMode('home');
      }
    }, 1000);
  };

  const handleRegister = () => {
    if (!name || !employeeId) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setMode('verifying');
      setTimeout(() => {
        // Simulate verification
        const verified = Math.random() > 0.3;
        setMode(verified ? 'confirmInfo' : 'verifyFailed');
        if (verified) {
          setCompany('示例保险公司');
          setBranch('北京分公司');
        }
      }, 1500);
    }, 500);
  };

  // Helper function to calculate price
  const calculatePrice = (items: typeof selectedItems, level: AwardLevel, isFirstYear: boolean, awardType: AwardType) => {
    let total = 0;
    if (items.certificate) total += 219;
    if (items.stamp && !(isFirstYear && awardType === 'IQA')) total += 79; // First year IQA stamp is free
    if (items.medal) total += 669;
    if (items.badge) {
      if (level === '银') total += 228;
      else if (level === '金') total += 258;
      else total += 288;
    }
    return total;
  };

  const handleAddToCart = () => {
    if (!currentProduct) return;
    const price = calculatePrice(selectedItems, selectedLevel, parseInt(yearsOfAward) === 1, currentProduct.awardType);
    const newItem: CartItem = {
      id: Date.now().toString(),
      awardType: currentProduct.awardType,
      productType: currentProduct.productType,
      level: selectedLevel,
      certificateIncluded: selectedItems.certificate,
      stampIncluded: selectedItems.stamp,
      medalIncluded: selectedItems.medal,
      badgeIncluded: selectedItems.badge,
      price,
    };
    setCart([...cart, newItem]);
    alert('已添加到购物车');
  };

  const handleBuyNow = () => {
    if (!currentProduct) return;
    const price = calculatePrice(selectedItems, selectedLevel, parseInt(yearsOfAward) === 1, currentProduct.awardType);
    const newItem: CartItem = {
      id: Date.now().toString(),
      awardType: currentProduct.awardType,
      productType: currentProduct.productType,
      level: selectedLevel,
      certificateIncluded: selectedItems.certificate,
      stampIncluded: selectedItems.stamp,
      medalIncluded: selectedItems.medal,
      badgeIncluded: selectedItems.badge,
      price,
    };
    setCart([...cart, newItem]);
    setCheckedCartItems([...checkedCartItems, newItem.id]);
    setMode('checkout');
  };

  const handleCheckout = () => {
    if (checkedCartItems.length === 0) {
      alert('请选择要结算的商品');
      return;
    }
    if (!selectedAddress) {
      setMode('myAddress');
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePayment = () => {
    const checkedItems = cart.filter(item => checkedCartItems.includes(item.id));
    const newOrder: Order = {
      id: `ORD${Date.now()}`,
      items: checkedItems,
      totalPrice: checkedItems.reduce((sum, item) => sum + item.price, 0),
      status: '待发货',
      createdAt: new Date(),
      address: selectedAddress || undefined,
    };
    setOrders([newOrder, ...orders]);
    setCart(cart.filter(item => !checkedCartItems.includes(item.id)));
    setCheckedCartItems([]);
    setShowPaymentModal(false);
    setMode('paymentSuccess');
  };

  const handleDeleteCartItems = () => {
    setCart(cart.filter(item => !selectedCartItems.includes(item.id)));
    setSelectedCartItems([]);
    setIsEditingCart(false);
  };

  const isEligible = (awardType: AwardType, level: AwardLevel) => {
    return eligibleAwards.some(award => award.type === awardType && award.level === level);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col relative">
      {/* Decorative Background Curve */}
      <div
        className="absolute top-0 right-0 w-full h-96 pointer-events-none overflow-hidden"
        style={{ zIndex: 0 }}
      >
        <svg
          className="absolute top-0 right-0 w-full h-full"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMaxYMin slice"
          style={{ opacity: 0.15 }}
        >
          <path
            d="M 1000,0 C 800,200 600,400 400,600 C 200,800 0,1000 0,1000 L 1000,1000 Z"
            fill="url(#champagneGradient)"
          />
          <defs>
            <linearGradient id="champagneGradient" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#D4AF37', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#F4E4C1', stopOpacity: 0.3 }} />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Content */}
      <div className="relative" style={{ zIndex: 1 }}>
        {/* Header - Only show on login/register pages */}
        {['login', 'register', 'verifying', 'verifyFailed', 'confirmInfo', 'bindPhone'].includes(mode) && <Header />}

        {/* Main Content */}
        <div className="flex-1 px-8 max-w-md mx-auto w-full">
          {mode === 'login' ? (
            // Login Page
            <div className="mb-12">
              <h2 className="mb-6 text-[32px]" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}><span className="font-bold">欢迎登录</span></h2>

              {/* Phone Number Input */}
              <div className="mb-4">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center">
                    <Phone size={20} style={{ color: '#C9A03D' }} />
                  </div>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="请输入手机号"
                    className="w-full pl-14 pr-4 py-4 rounded-2xl text-base outline-none transition-all duration-200 focus:ring-2"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: 'none',
                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                    }}
                  />
                </div>
              </div>

              {/* Verification Code Input */}
              <div className="flex gap-3 mb-6">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="请输入验证码"
                    className="w-full px-4 py-4 rounded-2xl text-base outline-none transition-all duration-200 focus:ring-2"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: 'none',
                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                    }}
                  />
                </div>
                <button
                  onClick={handleGetVerificationCode}
                  disabled={!phoneNumber || countdown > 0}
                  className="px-6 py-4 rounded-2xl text-sm font-medium whitespace-nowrap transition-all duration-200"
                  style={{
                    backgroundColor: !phoneNumber || countdown > 0 ? '#E5E7EB' : '#1A2A4F',
                    color: !phoneNumber || countdown > 0 ? '#9CA3AF' : '#C9A03D',
                    fontFamily: 'PingFang SC, Inter, sans-serif',
                    cursor: !phoneNumber || countdown > 0 ? 'not-allowed' : 'pointer',
                    fontWeight: 600,
                  }}
                >
                  {countdown > 0 ? `${countdown}s` : '获取验证码'}
                </button>
              </div>

              {/* Terms Checkbox */}
              <div className="mb-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded cursor-pointer"
                    style={{ accentColor: '#C9A03D' }}
                  />
                  <span className="text-sm leading-relaxed" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                    已阅读并同意
                    <a href="#" className="mx-1 hover:underline" style={{ color: '#C9A03D' }}>《用户协议》</a>
                    和
                    <a href="#" className="ml-1 hover:underline" style={{ color: '#C9A03D' }}>《隐私政策》</a>
                  </span>
                </label>
              </div>

              {/* Login Button */}
              <button
                onClick={handleLogin}
                disabled={!phoneNumber || !verificationCode || !agreedToTerms || loading}
                className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-all duration-300 transform hover:scale-[1.02] disabled:transform-none disabled:cursor-not-allowed"
                style={{
                  background: !phoneNumber || !verificationCode || !agreedToTerms || loading
                    ? '#E5E7EB'
                    : 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                  fontFamily: 'PingFang SC, Inter, sans-serif',
                  boxShadow: !phoneNumber || !verificationCode || !agreedToTerms || loading
                    ? 'none'
                    : '0 4px 12px rgba(201, 160, 61, 0.3)',
                  letterSpacing: '0.5px',
                }}
              >
                {loading ? '登录中...' : '登录'}
              </button>

              {/* Register Link */}
              <div className="text-center mt-8">
                <button
                  onClick={() => setMode('register')}
                  className="text-sm hover:underline transition-all duration-200"
                  style={{
                    color: '#64748B',
                    fontFamily: 'PingFang SC, Inter, sans-serif',
                  }}
                >
                  还没有账号？<span style={{ color: '#C9A03D', fontWeight: 600 }}>去注册</span>
                </button>
              </div>
            </div>
          ) : mode === 'register' ? (
            // Register Page
            <div className="mb-12">
              <h2 className="mb-6 text-[32px]" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                首次注册
              </h2>

              {/* Name Input */}
              <div className="mb-4">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center">
                    <User size={20} style={{ color: '#C9A03D' }} />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="请输入姓名"
                    className="w-full pl-14 pr-4 py-4 rounded-2xl text-base outline-none transition-all duration-200 focus:ring-2"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: 'none',
                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                    }}
                  />
                </div>
              </div>

              {/* Employee ID Input */}
              <div className="mb-8">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center">
                    <Hash size={20} style={{ color: '#C9A03D' }} />
                  </div>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="请输入工号"
                    className="w-full pl-14 pr-4 py-4 rounded-2xl text-base outline-none transition-all duration-200 focus:ring-2"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: 'none',
                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                    }}
                  />
                </div>
              </div>

              {/* Register Button */}
              <button
                onClick={handleRegister}
                disabled={!name || !employeeId || loading}
                className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-all duration-300 transform hover:scale-[1.02] disabled:transform-none disabled:cursor-not-allowed"
                style={{
                  background: !name || !employeeId || loading
                    ? '#E5E7EB'
                    : 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                  fontFamily: 'PingFang SC, Inter, sans-serif',
                  boxShadow: !name || !employeeId || loading
                    ? 'none'
                    : '0 4px 12px rgba(201, 160, 61, 0.3)',
                  letterSpacing: '0.5px',
                }}
              >
                {loading ? '验证中...' : '确定'}
              </button>

              {/* Login Link */}
              <div className="text-center mt-8">
                <button
                  onClick={() => setMode('login')}
                  className="text-sm hover:underline transition-all duration-200"
                  style={{
                    color: '#64748B',
                    fontFamily: 'PingFang SC, Inter, sans-serif',
                  }}
                >
                  已有账号？<span style={{ color: '#C9A03D', fontWeight: 600 }}>去登录</span>
                </button>
              </div>
            </div>
          ) : mode === 'verifying' ? (
            // Verifying Page
            <div className="mb-12 text-center py-20">
              <div className="mb-8">
                <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-t-transparent" style={{ borderColor: '#C9A03D', borderTopColor: 'transparent' }} />
              </div>
              <h2 className="text-2xl mb-3" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                验证中...
              </h2>
              <p className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                正在验证您的身份信息
              </p>
            </div>
          ) : mode === 'verifyFailed' ? (
            // Verify Failed Page
            <div className="mb-12 text-center py-12">
              <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-full" style={{ backgroundColor: '#FEE2E2' }}>
                <X size={48} style={{ color: '#DC2626' }} />
              </div>
              <h2 className="text-2xl mb-3" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                验证失败
              </h2>
              <p className="text-sm mb-8" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                未找到您的工号信息，请检查后重试
              </p>
              <button
                onClick={() => setMode('register')}
                className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-all duration-300"
                style={{
                  background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                  fontFamily: 'PingFang SC, Inter, sans-serif',
                  boxShadow: '0 4px 12px rgba(201, 160, 61, 0.3)',
                }}
              >
                返回重试
              </button>
            </div>
          ) : mode === 'confirmInfo' ? (
            // Confirm Info Page
            <div className="mb-12">
              <h2 className="mb-6 text-[32px]" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                确认信息
              </h2>

              <div className="mb-6 p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                <div className="mb-4 pb-4 border-b" style={{ borderColor: '#E5E7EB' }}>
                  <div className="text-sm mb-1" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>姓名</div>
                  <div className="text-base" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>{name}</div>
                </div>
                <div className="mb-4 pb-4 border-b" style={{ borderColor: '#E5E7EB' }}>
                  <div className="text-sm mb-1" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>工号</div>
                  <div className="text-base" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>{employeeId}</div>
                </div>
                <div className="mb-4 pb-4 border-b" style={{ borderColor: '#E5E7EB' }}>
                  <div className="text-sm mb-1" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>公司</div>
                  <div className="text-base" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>{company}</div>
                </div>
                <div className="mb-4 pb-4 border-b" style={{ borderColor: '#E5E7EB' }}>
                  <div className="text-sm mb-1" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>分公司</div>
                  <div className="text-base" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>{branch}</div>
                </div>
                <div>
                  <div className="text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>获奖年数</div>
                  <input
                    type="number"
                    value={yearsOfAward}
                    onChange={(e) => setYearsOfAward(e.target.value)}
                    placeholder="请输入获奖年数"
                    min="1"
                    max="99"
                    className="w-full px-4 py-3 rounded-xl text-base outline-none"
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>
              </div>

              <button
                onClick={() => yearsOfAward && setMode('bindPhone')}
                disabled={!yearsOfAward}
                className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-all duration-300 disabled:cursor-not-allowed"
                style={{
                  background: yearsOfAward ? 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)' : '#E5E7EB',
                  fontFamily: 'PingFang SC, Inter, sans-serif',
                  boxShadow: yearsOfAward ? '0 4px 12px rgba(201, 160, 61, 0.3)' : 'none',
                }}
              >
                下一步
              </button>
            </div>
          ) : mode === 'bindPhone' ? (
            // Bind Phone Page
            <div className="mb-12">
              <h2 className="mb-6 text-[32px]" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                绑定手机
              </h2>

              <div className="mb-4">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center">
                    <Phone size={20} style={{ color: '#C9A03D' }} />
                  </div>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="请输入手机号"
                    className="w-full pl-14 pr-4 py-4 rounded-2xl text-base outline-none"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: 'none',
                    }}
                  />
                </div>
              </div>

              <div className="flex gap-3 mb-6">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="请输入验证码"
                    className="w-full px-4 py-4 rounded-2xl text-base outline-none"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: 'none',
                    }}
                  />
                </div>
                <button
                  onClick={handleGetVerificationCode}
                  disabled={!phoneNumber || countdown > 0 || !agreedToTerms}
                  className="px-6 py-4 rounded-2xl text-sm font-medium whitespace-nowrap"
                  style={{
                    backgroundColor: !phoneNumber || countdown > 0 || !agreedToTerms ? '#E5E7EB' : '#1A2A4F',
                    color: !phoneNumber || countdown > 0 || !agreedToTerms ? '#9CA3AF' : '#C9A03D',
                    fontFamily: 'PingFang SC, Inter, sans-serif',
                    cursor: !phoneNumber || countdown > 0 || !agreedToTerms ? 'not-allowed' : 'pointer',
                    fontWeight: 600,
                  }}
                >
                  {countdown > 0 ? `${countdown}s` : '获取验证码'}
                </button>
              </div>

              <div className="mb-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded cursor-pointer"
                    style={{ accentColor: '#C9A03D' }}
                  />
                  <span className="text-sm leading-relaxed" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                    已阅读并同意
                    <a href="#" className="mx-1 hover:underline" style={{ color: '#C9A03D' }}>《用户协议》</a>
                    和
                    <a href="#" className="ml-1 hover:underline" style={{ color: '#C9A03D' }}>《隐私政策》</a>
                  </span>
                </label>
              </div>

              <button
                onClick={() => {
                  if (phoneNumber && verificationCode && agreedToTerms) {
                    setRegisteredPhones([...registeredPhones, phoneNumber]);
                    setMode('home');
                  }
                }}
                disabled={!phoneNumber || !verificationCode || !agreedToTerms}
                className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-all duration-300 disabled:cursor-not-allowed"
                style={{
                  background: phoneNumber && verificationCode && agreedToTerms ? 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)' : '#E5E7EB',
                  fontFamily: 'PingFang SC, Inter, sans-serif',
                  boxShadow: phoneNumber && verificationCode && agreedToTerms ? '0 4px 12px rgba(201, 160, 61, 0.3)' : 'none',
                }}
              >
                登录
              </button>
            </div>
          ) : mode === 'home' ? (
            // Home Page
            <div className="pb-20">
              {/* Top Bar */}
              <div className="py-6 flex items-center justify-between">
                <div>
                  <h1 className="text-2xl mb-1" style={{ color: '#1A2A4F', fontFamily: 'Georgia, serif', fontWeight: 700 }}>LIMRA</h1>
                  <p className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>荣誉奖项申请系统</p>
                </div>
                <Trophy size={32} style={{ color: '#C9A03D' }} />
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {(['IQA', 'IAP', 'IQMA'] as AwardType[]).flatMap(awardType =>
                  [
                    { type: awardType, productType: 'certificate' as ProductType, name: `${awardType} 证书/印章`, price: '¥219起' },
                    { type: awardType, productType: 'medal' as ProductType, name: `${awardType} 奖牌/奖章`, price: '¥669起' }
                  ]
                ).map((product, idx) => {
                  const eligible = eligibleAwards.some(a => a.type === product.type);
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (eligible) {
                          setCurrentProduct({ awardType: product.type, productType: product.productType });
                          setMode('productDetail');
                        }
                      }}
                      className={`p-5 rounded-2xl transition-all duration-200 ${eligible ? 'cursor-pointer hover:scale-[1.02]' : 'opacity-50 cursor-not-allowed'}`}
                      style={{
                        backgroundColor: '#F5F6F8',
                        boxShadow: eligible ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
                      }}
                    >
                      <div className="mb-4 flex items-center justify-center h-20">
                        <Trophy size={48} style={{ color: eligible ? '#C9A03D' : '#9CA3AF' }} />
                      </div>
                      <div className="text-center">
                        <div className="text-sm mb-1 font-semibold" style={{ color: eligible ? '#1A2A4F' : '#9CA3AF', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                          {product.name}
                        </div>
                        <div className="text-xs" style={{ color: eligible ? '#C9A03D' : '#9CA3AF', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                          {product.price}
                        </div>
                      </div>
                      {!eligible && (
                        <div className="mt-2 text-center">
                          <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: '#FEE2E2', color: '#DC2626', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                            未达成
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Navigation */}
              <div className="fixed bottom-0 left-0 right-0 bg-white border-t px-4 py-3 flex justify-around" style={{ borderColor: '#E5E7EB' }}>
                <button onClick={() => setMode('home')} className="flex flex-col items-center gap-1">
                  <Trophy size={24} style={{ color: '#C9A03D' }} />
                  <span className="text-xs" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>全部奖项</span>
                </button>
                <button onClick={() => setMode('cart')} className="flex flex-col items-center gap-1 relative">
                  <ShoppingCart size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>购物车</span>
                  {cart.length > 0 && (
                    <span className="absolute -top-1 right-6 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.length}
                    </span>
                  )}
                </button>
                <button onClick={() => setMode('myAwards')} className="flex flex-col items-center gap-1">
                  <Award size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>我的奖项</span>
                </button>
                <button onClick={() => setMode('profile')} className="flex flex-col items-center gap-1">
                  <UserCircle size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>个人中心</span>
                </button>
              </div>
            </div>
          ) : mode === 'productDetail' ? (
            // Product Detail Page
            <div className="pb-8">
              <div className="py-6 flex items-center gap-4">
                <button onClick={() => setMode('home')} className="p-2" style={{ color: '#1A2A4F' }}>
                  <ChevronRight size={24} className="rotate-180" />
                </button>
                <h1 className="text-xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  2026 {currentProduct?.awardType} {currentProduct?.productType === 'certificate' ? '证书/印章' : '奖牌/奖章'}
                </h1>
              </div>

              <div className="mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-amber-50 rounded-2xl p-12 flex items-center justify-center mb-6">
                  <Trophy size={96} style={{ color: '#C9A03D' }} />
                </div>

                <div className="mb-6 p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                  <div className="text-sm mb-3" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>选择等级</div>
                  <div className="flex gap-2">
                    {(['银', '金', '铂金'] as AwardLevel[]).map(level => (
                      <button
                        key={level}
                        onClick={() => setSelectedLevel(level)}
                        className="flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all"
                        style={{
                          backgroundColor: selectedLevel === level ? '#1A2A4F' : '#FFFFFF',
                          color: selectedLevel === level ? '#C9A03D' : '#64748B',
                          fontFamily: 'PingFang SC, Inter, sans-serif',
                          border: `1px solid ${selectedLevel === level ? '#1A2A4F' : '#E5E7EB'}`,
                        }}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6 p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                  <div className="text-sm mb-3" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>配件套餐</div>

                  {currentProduct?.productType === 'certificate' && (
                    <div className="space-y-2">
                      <label className="flex items-center gap-3 p-3 rounded-xl bg-white cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedItems.certificate}
                          onChange={(e) => setSelectedItems({ ...selectedItems, certificate: e.target.checked })}
                          className="w-5 h-5 rounded"
                          style={{ accentColor: '#C9A03D' }}
                        />
                        <span className="flex-1" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>证书</span>
                        <span style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>¥219</span>
                      </label>
                      <label className="flex items-center gap-3 p-3 rounded-xl bg-white cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedItems.stamp}
                          onChange={(e) => setSelectedItems({ ...selectedItems, stamp: e.target.checked })}
                          className="w-5 h-5 rounded"
                          style={{ accentColor: '#C9A03D' }}
                        />
                        <span className="flex-1" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>印章</span>
                        <span style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                          {parseInt(yearsOfAward) === 1 && currentProduct?.awardType === 'IQA' ? '免费' : '¥79'}
                        </span>
                      </label>
                    </div>
                  )}

                  {currentProduct?.productType === 'medal' && (
                    <div className="space-y-2">
                      <label className="flex items-center gap-3 p-3 rounded-xl bg-white cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedItems.medal}
                          onChange={(e) => setSelectedItems({ ...selectedItems, medal: e.target.checked })}
                          className="w-5 h-5 rounded"
                          style={{ accentColor: '#C9A03D' }}
                        />
                        <span className="flex-1" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>奖牌</span>
                        <span style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>¥669</span>
                      </label>
                      <label className="flex items-center gap-3 p-3 rounded-xl bg-white cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedItems.badge}
                          onChange={(e) => setSelectedItems({ ...selectedItems, badge: e.target.checked })}
                          className="w-5 h-5 rounded"
                          style={{ accentColor: '#C9A03D' }}
                        />
                        <span className="flex-1" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>奖章（{selectedLevel}）</span>
                        <span style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                          ¥{selectedLevel === '银' ? '228' : selectedLevel === '金' ? '258' : '288'}
                        </span>
                      </label>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 py-4 rounded-2xl text-base font-semibold transition-all"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '2px solid #1A2A4F',
                    }}
                  >
                    加入购物车
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 py-4 rounded-2xl text-base font-semibold text-white transition-all"
                    style={{
                      background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      boxShadow: '0 4px 12px rgba(201, 160, 61, 0.3)',
                    }}
                  >
                    立即购买
                  </button>
                </div>
              </div>
            </div>
          ) : mode === 'cart' ? (
            // Cart Page
            <div className="pb-32">
              <div className="py-6 flex items-center gap-4">
                <h1 className="flex-1 text-2xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  购物车
                </h1>
                {cart.length > 0 && (
                  <button
                    onClick={() => {
                      setIsEditingCart(!isEditingCart);
                      setSelectedCartItems([]);
                    }}
                    className="text-sm px-4 py-2 rounded-xl"
                    style={{
                      color: isEditingCart ? '#DC2626' : '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      fontWeight: 600,
                    }}
                  >
                    {isEditingCart ? '退出编辑' : '编辑'}
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-20">
                  <ShoppingCart size={64} style={{ color: '#E5E7EB' }} className="mx-auto mb-4" />
                  <p style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>购物车为空</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => (
                      <div key={item.id} className="p-4 rounded-2xl flex items-center gap-4" style={{ backgroundColor: '#F5F6F8' }}>
                        <input
                          type="checkbox"
                          checked={isEditingCart ? selectedCartItems.includes(item.id) : checkedCartItems.includes(item.id)}
                          onChange={(e) => {
                            if (isEditingCart) {
                              if (e.target.checked) {
                                setSelectedCartItems([...selectedCartItems, item.id]);
                              } else {
                                setSelectedCartItems(selectedCartItems.filter(id => id !== item.id));
                              }
                            } else {
                              if (e.target.checked) {
                                setCheckedCartItems([...checkedCartItems, item.id]);
                              } else {
                                setCheckedCartItems(checkedCartItems.filter(id => id !== item.id));
                              }
                            }
                          }}
                          className="w-5 h-5 rounded"
                          style={{ accentColor: '#C9A03D' }}
                        />
                        <div className="flex-1">
                          <div className="text-sm mb-1 font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                            2026 {item.awardType} {item.productType === 'certificate' ? '证书/印章' : '奖牌/奖章'}
                          </div>
                          <div className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                            等级: {item.level}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-semibold" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif' }}>¥{item.price}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {!isEditingCart && (
                    <div className="fixed bottom-16 left-0 right-0 bg-white border-t p-4 flex items-center gap-4" style={{ borderColor: '#E5E7EB' }}>
                      <div className="flex-1">
                        <div className="text-xs mb-1" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>合计</div>
                        <div className="text-xl font-semibold" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                          ¥{cart.filter(item => checkedCartItems.includes(item.id)).reduce((sum, item) => sum + item.price, 0)}
                        </div>
                      </div>
                      <button
                        onClick={() => setMode('checkout')}
                        disabled={checkedCartItems.length === 0}
                        className="px-8 py-4 rounded-2xl text-base font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          background: checkedCartItems.length > 0 ? 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)' : '#E5E7EB',
                          fontFamily: 'PingFang SC, Inter, sans-serif',
                          boxShadow: checkedCartItems.length > 0 ? '0 4px 12px rgba(201, 160, 61, 0.3)' : 'none',
                        }}
                      >
                        去结算
                      </button>
                    </div>
                  )}
                  {isEditingCart && (
                    <div className="fixed bottom-16 left-0 right-0 bg-white border-t p-4" style={{ borderColor: '#E5E7EB' }}>
                      <button
                        onClick={handleDeleteCartItems}
                        disabled={selectedCartItems.length === 0}
                        className="w-full py-4 rounded-2xl text-base font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          background: selectedCartItems.length > 0 ? '#DC2626' : '#E5E7EB',
                          fontFamily: 'PingFang SC, Inter, sans-serif',
                        }}
                      >
                        删除 ({selectedCartItems.length})
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Bottom Navigation */}
              <div className="fixed bottom-0 left-0 right-0 bg-white border-t px-4 py-3 flex justify-around" style={{ borderColor: '#E5E7EB' }}>
                <button onClick={() => setMode('home')} className="flex flex-col items-center gap-1">
                  <Trophy size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>全部奖项</span>
                </button>
                <button onClick={() => setMode('cart')} className="flex flex-col items-center gap-1 relative">
                  <ShoppingCart size={24} style={{ color: '#C9A03D' }} />
                  <span className="text-xs" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>购物车</span>
                  {cart.length > 0 && (
                    <span className="absolute -top-1 right-6 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.length}
                    </span>
                  )}
                </button>
                <button onClick={() => setMode('myAwards')} className="flex flex-col items-center gap-1">
                  <Award size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>我的奖项</span>
                </button>
                <button onClick={() => setMode('profile')} className="flex flex-col items-center gap-1">
                  <UserCircle size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>个人中心</span>
                </button>
              </div>
            </div>
          ) : mode === 'checkout' ? (
            // Checkout Page
            <div className="pb-32">
              <div className="py-6 flex items-center gap-4">
                <button onClick={() => setMode('cart')} className="p-2" style={{ color: '#1A2A4F' }}>
                  <ChevronRight size={24} className="rotate-180" />
                </button>
                <h1 className="text-xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  订单结算
                </h1>
              </div>

              <div
                onClick={() => setMode('myAddress')}
                className="mb-4 p-5 rounded-2xl cursor-pointer hover:opacity-80 transition-all"
                style={{ backgroundColor: '#F5F6F8' }}
              >
                <div className="flex items-center gap-3">
                  <MapPin size={20} style={{ color: '#C9A03D' }} />
                  <div className="flex-1">
                    {selectedAddress ? (
                      <>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>{selectedAddress.name}</span>
                          <span style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>{selectedAddress.phone}</span>
                        </div>
                        <div className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                          {selectedAddress.province} {selectedAddress.city} {selectedAddress.district} {selectedAddress.detail}
                        </div>
                      </>
                    ) : (
                      <div style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                        请选择收货地址
                      </div>
                    )}
                  </div>
                  <ChevronRight size={20} style={{ color: '#64748B' }} />
                </div>
              </div>

              <div className="mb-6 p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                <div className="text-sm mb-3 font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>订单详情</div>
                <div className="space-y-3">
                  {cart.filter(item => checkedCartItems.includes(item.id)).map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                        2026 {item.awardType} {item.productType === 'certificate' ? '证书/印章' : '奖牌/奖章'}
                      </span>
                      <span className="text-sm font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>¥{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4" style={{ borderColor: '#E5E7EB' }}>
                <div className="flex items-center justify-between mb-4">
                  <span style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>合计</span>
                  <span className="text-2xl font-semibold" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                    ¥{cart.filter(item => checkedCartItems.includes(item.id)).reduce((sum, item) => sum + item.price, 0)}
                  </span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white"
                  style={{
                    background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                    fontFamily: 'PingFang SC, Inter, sans-serif',
                    boxShadow: '0 4px 12px rgba(201, 160, 61, 0.3)',
                  }}
                >
                  立即购买
                </button>
              </div>

              {/* Payment Modal */}
              {showPaymentModal && (
                <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)', zIndex: 100 }}>
                  <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 relative">
                    <button
                      onClick={() => {
                        const checkedItems = cart.filter(item => checkedCartItems.includes(item.id));
                        const newOrder: Order = {
                          id: `ORD${Date.now()}`,
                          items: checkedItems,
                          totalPrice: checkedItems.reduce((sum, item) => sum + item.price, 0),
                          status: '待付款',
                          createdAt: new Date(),
                          address: selectedAddress || undefined,
                        };
                        setOrders([newOrder, ...orders]);
                        setShowPaymentModal(false);
                      }}
                      className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-all"
                      style={{ color: '#64748B' }}
                    >
                      <X size={24} />
                    </button>

                    <div className="text-center mb-6 mt-4">
                      <div className="text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>支付金额</div>
                      <div className="text-4xl font-bold" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                        ¥{cart.filter(item => checkedCartItems.includes(item.id)).reduce((sum, item) => sum + item.price, 0)}
                      </div>
                    </div>

                    <button
                      onClick={handlePayment}
                      className="w-full py-4 rounded-2xl text-base font-semibold text-white"
                      style={{
                        background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                        fontFamily: 'PingFang SC, Inter, sans-serif',
                        boxShadow: '0 4px 12px rgba(201, 160, 61, 0.3)',
                      }}
                    >
                      确认支付
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : mode === 'paymentSuccess' ? (
            // Payment Success Page
            <div className="pb-8 text-center">
              <div className="py-12">
                <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-full" style={{ backgroundColor: '#D1FAE5' }}>
                  <Check size={48} style={{ color: '#10B981' }} />
                </div>
                <h2 className="text-2xl mb-3" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  支付成功
                </h2>

                <div className="my-8 p-8 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                  <div className="mb-4 flex items-center justify-center">
                    <Trophy size={96} style={{ color: '#C9A03D' }} />
                  </div>
                  <p className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                    恭喜获得 2026 年 IQA 金奖
                  </p>
                  <p className="text-xs mt-2" style={{ color: '#9CA3AF', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                    长按保存海报
                  </p>
                </div>

                <button
                  onClick={() => setMode('myOrders')}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white"
                  style={{
                    background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                    fontFamily: 'PingFang SC, Inter, sans-serif',
                    boxShadow: '0 4px 12px rgba(201, 160, 61, 0.3)',
                  }}
                >
                  查看订单
                </button>
              </div>
            </div>
          ) : mode === 'myAwards' ? (
            // My Awards Page
            <div className="pb-20">
              <div className="py-6">
                <h1 className="text-2xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  我的奖项
                </h1>
              </div>

              {orders.filter(o => o.status === '已发货' || o.status === '已关闭').length === 0 ? (
                <div className="text-center py-20">
                  <Award size={64} style={{ color: '#E5E7EB' }} className="mx-auto mb-4" />
                  <p style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>暂无奖项</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {orders.filter(o => o.status === '已发货' || o.status === '已关闭').map((order, idx) => (
                    <div key={idx} className="p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                      <Trophy size={64} style={{ color: '#C9A03D' }} className="mx-auto mb-3" />
                      <div className="text-center text-sm" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                        2026 {order.items[0]?.awardType}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Navigation */}
              <div className="fixed bottom-0 left-0 right-0 bg-white border-t px-4 py-3 flex justify-around" style={{ borderColor: '#E5E7EB' }}>
                <button onClick={() => setMode('home')} className="flex flex-col items-center gap-1">
                  <Trophy size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>全部奖项</span>
                </button>
                <button onClick={() => setMode('cart')} className="flex flex-col items-center gap-1 relative">
                  <ShoppingCart size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>购物车</span>
                  {cart.length > 0 && (
                    <span className="absolute -top-1 right-6 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.length}
                    </span>
                  )}
                </button>
                <button onClick={() => setMode('myAwards')} className="flex flex-col items-center gap-1">
                  <Award size={24} style={{ color: '#C9A03D' }} />
                  <span className="text-xs" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>我的奖项</span>
                </button>
                <button onClick={() => setMode('profile')} className="flex flex-col items-center gap-1">
                  <UserCircle size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>个人中心</span>
                </button>
              </div>
            </div>
          ) : mode === 'profile' ? (
            // Profile Page
            <div className="pb-20">
              <div className="py-6">
                <h1 className="text-2xl mb-1" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  个人中心
                </h1>
              </div>

              <div className="mb-6 p-6 rounded-2xl flex items-center gap-4" style={{ background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)' }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <User size={32} style={{ color: '#FFFFFF' }} />
                </div>
                <div className="flex-1">
                  <div className="text-lg mb-1" style={{ color: '#FFFFFF', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>{name}</div>
                  <div className="text-sm" style={{ color: 'rgba(255,255,255,0.8)', fontFamily: 'PingFang SC, Inter, sans-serif' }}>{phoneNumber}</div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <button
                  onClick={() => setMode('myInfo')}
                  className="w-full p-5 rounded-2xl flex items-center justify-between hover:opacity-80 transition-all"
                  style={{ backgroundColor: '#F5F6F8' }}
                >
                  <span style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>我的信息</span>
                  <ChevronRight size={20} style={{ color: '#64748B' }} />
                </button>
                <button
                  onClick={() => setMode('myAddress')}
                  className="w-full p-5 rounded-2xl flex items-center justify-between hover:opacity-80 transition-all"
                  style={{ backgroundColor: '#F5F6F8' }}
                >
                  <span style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>我的地址</span>
                  <ChevronRight size={20} style={{ color: '#64748B' }} />
                </button>
                <button
                  onClick={() => setMode('myOrders')}
                  className="w-full p-5 rounded-2xl flex items-center justify-between hover:opacity-80 transition-all"
                  style={{ backgroundColor: '#F5F6F8' }}
                >
                  <span style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>我的订单</span>
                  <ChevronRight size={20} style={{ color: '#64748B' }} />
                </button>
                <button
                  onClick={() => setMode('login')}
                  className="w-full p-5 rounded-2xl flex items-center justify-between hover:opacity-80 transition-all"
                  style={{ backgroundColor: '#FEE2E2' }}
                >
                  <span style={{ color: '#DC2626', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>退出登录</span>
                </button>
              </div>

              {/* Bottom Navigation */}
              <div className="fixed bottom-0 left-0 right-0 bg-white border-t px-4 py-3 flex justify-around" style={{ borderColor: '#E5E7EB' }}>
                <button onClick={() => setMode('home')} className="flex flex-col items-center gap-1">
                  <Trophy size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>全部奖项</span>
                </button>
                <button onClick={() => setMode('cart')} className="flex flex-col items-center gap-1 relative">
                  <ShoppingCart size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>购物车</span>
                  {cart.length > 0 && (
                    <span className="absolute -top-1 right-6 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.length}
                    </span>
                  )}
                </button>
                <button onClick={() => setMode('myAwards')} className="flex flex-col items-center gap-1">
                  <Award size={24} style={{ color: '#64748B' }} />
                  <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>我的奖项</span>
                </button>
                <button onClick={() => setMode('profile')} className="flex flex-col items-center gap-1">
                  <UserCircle size={24} style={{ color: '#C9A03D' }} />
                  <span className="text-xs" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>个人中心</span>
                </button>
              </div>
            </div>
          ) : mode === 'myInfo' ? (
            // My Info Page
            <div className="pb-8">
              <div className="py-6 flex items-center gap-4">
                <button onClick={() => setMode('profile')} className="p-2" style={{ color: '#1A2A4F' }}>
                  <ChevronRight size={24} className="rotate-180" />
                </button>
                <h1 className="text-xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  我的信息
                </h1>
              </div>

              <div className="mb-6 flex justify-center">
                <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)' }}>
                  <User size={48} style={{ color: '#FFFFFF' }} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                  <div className="text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>姓名</div>
                  <div className="text-base" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>{name}</div>
                </div>
                <div className="p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                  <div className="text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>工号</div>
                  <div className="text-base" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>{employeeId}</div>
                </div>
                <div className="p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                  <div className="text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>公司</div>
                  <div className="text-base" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>{company}</div>
                </div>
                <div className="p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                  <div className="text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>分公司</div>
                  <div className="text-base" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 500 }}>{branch}</div>
                </div>
                <div className="p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                  <div className="text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>获奖年数（可修改）</div>
                  <input
                    type="number"
                    value={yearsOfAward}
                    onChange={(e) => setYearsOfAward(e.target.value)}
                    min="1"
                    max="99"
                    className="w-full px-4 py-3 rounded-xl text-base outline-none"
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>
              </div>
            </div>
          ) : mode === 'myAddress' ? (
            // My Address Page
            <div className="pb-8">
              <div className="py-6 flex items-center gap-4">
                <button onClick={() => setMode('profile')} className="p-2" style={{ color: '#1A2A4F' }}>
                  <ChevronRight size={24} className="rotate-180" />
                </button>
                <h1 className="flex-1 text-xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  我的地址
                </h1>
              </div>

              {addresses.length === 0 ? (
                <div className="text-center py-20">
                  <MapPin size={64} style={{ color: '#E5E7EB' }} className="mx-auto mb-4" />
                  <p className="mb-6" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>暂无收货地址</p>
                </div>
              ) : (
                <div className="space-y-3 mb-6">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      onClick={() => {
                        setSelectedAddress(addr);
                        if (cart.length > 0) {
                          setMode('checkout');
                        }
                      }}
                      className="p-5 rounded-2xl cursor-pointer hover:opacity-80 transition-all"
                      style={{ backgroundColor: '#F5F6F8', border: selectedAddress?.id === addr.id ? '2px solid #C9A03D' : 'none' }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>{addr.name}</span>
                            <span style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>{addr.phone}</span>
                            {addr.isDefault && (
                              <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#D1FAE5', color: '#10B981', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                                默认
                              </span>
                            )}
                          </div>
                          <div className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                            {addr.province} {addr.city} {addr.district} {addr.detail}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setAddressForm({
                              name: addr.name,
                              phone: addr.phone,
                              province: addr.province,
                              city: addr.city,
                              district: addr.district,
                              detail: addr.detail,
                            });
                            setCurrentOrder({ ...addr, id: addr.id } as any);
                            setMode('addressEdit');
                          }}
                          className="p-2"
                          style={{ color: '#C9A03D' }}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => {
                  setAddressForm({
                    name: '',
                    phone: '',
                    province: '',
                    city: '',
                    district: '',
                    detail: '',
                  });
                  setCurrentOrder(null);
                  setMode('addressEdit');
                }}
                className="w-full py-4 rounded-2xl text-base font-semibold text-white"
                style={{
                  background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                  fontFamily: 'PingFang SC, Inter, sans-serif',
                  boxShadow: '0 4px 12px rgba(201, 160, 61, 0.3)',
                }}
              >
                新增地址
              </button>
            </div>
          ) : mode === 'addressEdit' ? (
            // Address Edit Page
            <div className="pb-8">
              <div className="py-6 flex items-center gap-4">
                <button onClick={() => setMode('myAddress')} className="p-2" style={{ color: '#1A2A4F' }}>
                  <ChevronRight size={24} className="rotate-180" />
                </button>
                <h1 className="text-xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  {currentOrder ? '编辑地址' : '新增地址'}
                </h1>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>联系人</label>
                  <input
                    type="text"
                    value={addressForm.name}
                    onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                    placeholder="请输入联系人姓名"
                    className="w-full px-4 py-3 rounded-xl text-base outline-none"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>手机号</label>
                  <input
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    placeholder="请输入手机号"
                    className="w-full px-4 py-3 rounded-xl text-base outline-none"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>省份</label>
                  <input
                    type="text"
                    value={addressForm.province}
                    onChange={(e) => setAddressForm({ ...addressForm, province: e.target.value })}
                    placeholder="如：北京市"
                    className="w-full px-4 py-3 rounded-xl text-base outline-none"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>城市</label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    placeholder="如：北京市"
                    className="w-full px-4 py-3 rounded-xl text-base outline-none"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>区县</label>
                  <input
                    type="text"
                    value={addressForm.district}
                    onChange={(e) => setAddressForm({ ...addressForm, district: e.target.value })}
                    placeholder="如：朝阳区"
                    className="w-full px-4 py-3 rounded-xl text-base outline-none"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>详细地址</label>
                  <textarea
                    value={addressForm.detail}
                    onChange={(e) => setAddressForm({ ...addressForm, detail: e.target.value })}
                    placeholder="请输入详细地址"
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl text-base outline-none resize-none"
                    style={{
                      backgroundColor: '#F5F6F8',
                      color: '#1A2A4F',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>

                <button
                  onClick={() => {
                    if (!addressForm.name || !addressForm.phone || !addressForm.province || !addressForm.city || !addressForm.district || !addressForm.detail) {
                      alert('请填写完整信息');
                      return;
                    }

                    if (currentOrder) {
                      // Edit existing address
                      setAddresses(addresses.map(addr =>
                        addr.id === (currentOrder as any).id
                          ? { ...addr, ...addressForm }
                          : addr
                      ));
                    } else {
                      // Add new address
                      const newAddr: Address = {
                        id: Date.now().toString(),
                        ...addressForm,
                        isDefault: addresses.length === 0,
                      };
                      setAddresses([...addresses, newAddr]);
                    }
                    setMode('myAddress');
                  }}
                  disabled={!addressForm.name || !addressForm.phone || !addressForm.province || !addressForm.city || !addressForm.district || !addressForm.detail}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: 'linear-gradient(135deg, #1A2A4F 0%, #C9A03D 100%)',
                    fontFamily: 'PingFang SC, Inter, sans-serif',
                    boxShadow: '0 4px 12px rgba(201, 160, 61, 0.3)',
                  }}
                >
                  保存并使用
                </button>

                {currentOrder && (
                  <button
                    onClick={() => {
                      if (confirm('确定删除此地址？')) {
                        setAddresses(addresses.filter(addr => addr.id !== (currentOrder as any).id));
                        setMode('myAddress');
                      }
                    }}
                    className="w-full py-4 rounded-2xl text-base font-semibold"
                    style={{
                      backgroundColor: '#FEE2E2',
                      color: '#DC2626',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                    }}
                  >
                    删除收货地址
                  </button>
                )}
              </div>
            </div>
          ) : mode === 'myOrders' ? (
            // My Orders Page
            <div className="pb-8">
              <div className="py-6 flex items-center gap-4">
                <button onClick={() => setMode('profile')} className="p-2" style={{ color: '#1A2A4F' }}>
                  <ChevronRight size={24} className="rotate-180" />
                </button>
                <h1 className="text-xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  我的订单
                </h1>
              </div>

              <div className="flex justify-between mb-6 px-2">
                {(['全部', '待付款', '待发货', '已发货'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderFilter(status)}
                    className="px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
                    style={{
                      backgroundColor: status === orderFilter ? '#1A2A4F' : 'transparent',
                      color: status === orderFilter ? '#C9A03D' : '#64748B',
                      fontFamily: 'PingFang SC, Inter, sans-serif',
                    }}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {(() => {
                const filteredOrders = orderFilter === '全部'
                  ? orders
                  : orders.filter(o => o.status === orderFilter);

                return filteredOrders.length === 0 ? (
                  <div className="text-center py-20">
                    <Package size={64} style={{ color: '#E5E7EB' }} className="mx-auto mb-4" />
                    <p style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>暂无订单</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      onClick={() => {
                        setCurrentOrder(order);
                        setMode('orderDetail');
                      }}
                      className="p-5 rounded-2xl cursor-pointer hover:opacity-80 transition-all"
                      style={{ backgroundColor: '#F5F6F8' }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                          订单号: {order.id}
                        </span>
                        <span
                          className="px-3 py-1 rounded-lg text-xs font-medium"
                          style={{
                            backgroundColor: order.status === '待付款' ? '#FEE2E2' : order.status === '已关闭' ? '#F3F4F6' : '#FEF3C7',
                            color: order.status === '待付款' ? '#DC2626' : order.status === '已关闭' ? '#6B7280' : '#F59E0B',
                            fontFamily: 'PingFang SC, Inter, sans-serif',
                          }}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className="space-y-2 mb-3">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="text-sm" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                            2026 {item.awardType} {item.productType === 'certificate' ? '证书/印章' : '奖牌/奖章'}
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                          {order.createdAt.toLocaleDateString()}
                        </span>
                        <span className="text-lg font-semibold" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                          ¥{order.totalPrice}
                        </span>
                      </div>
                    </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          ) : mode === 'orderDetail' ? (
            // Order Detail Page
            <div className="pb-8">
              <div className="py-6 flex items-center gap-4">
                <button onClick={() => setMode('myOrders')} className="p-2" style={{ color: '#1A2A4F' }}>
                  <ChevronRight size={24} className="rotate-180" />
                </button>
                <h1 className="text-xl" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif', fontWeight: 600 }}>
                  订单详情
                </h1>
              </div>

              {currentOrder && (
                <>
                  <div className="mb-4 p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>订单状态</span>
                      <span
                        className="px-3 py-1 rounded-lg text-sm font-medium"
                        style={{
                          backgroundColor: currentOrder.status === '待付款' ? '#FEE2E2' : currentOrder.status === '已关闭' ? '#F3F4F6' : '#FEF3C7',
                          color: currentOrder.status === '待付款' ? '#DC2626' : currentOrder.status === '已关闭' ? '#6B7280' : '#F59E0B',
                          fontFamily: 'PingFang SC, Inter, sans-serif',
                        }}
                      >
                        {currentOrder.status}
                      </span>
                    </div>
                    <div className="text-xs mb-2" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                      订单号: {currentOrder.id}
                    </div>
                    <div className="text-xs" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                      下单时间: {currentOrder.createdAt.toLocaleString()}
                    </div>
                  </div>

                  {currentOrder.address && (
                    <div className="mb-4 p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                      <div className="text-sm mb-2 font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>收货地址</div>
                      <div className="flex items-center gap-2 mb-1">
                        <span style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>{currentOrder.address.name}</span>
                        <span style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>{currentOrder.address.phone}</span>
                      </div>
                      <div className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                        {currentOrder.address.province} {currentOrder.address.city} {currentOrder.address.district} {currentOrder.address.detail}
                      </div>
                    </div>
                  )}

                  <div className="mb-4 p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                    <div className="text-sm mb-3 font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>商品详情</div>
                    <div className="space-y-3">
                      {currentOrder.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                            2026 {item.awardType} {item.productType === 'certificate' ? '证书/印章' : '奖牌/奖章'}
                          </span>
                          <span className="text-sm font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>¥{item.price}</span>
                        </div>
                      ))}
                      <div className="pt-3 border-t flex justify-between" style={{ borderColor: '#E5E7EB' }}>
                        <span style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>合计</span>
                        <span className="text-lg font-semibold" style={{ color: '#C9A03D', fontFamily: 'PingFang SC, Inter, sans-serif' }}>¥{currentOrder.totalPrice}</span>
                      </div>
                    </div>
                  </div>

                  {currentOrder.trackingNumber && (
                    <div className="mb-4 p-5 rounded-2xl" style={{ backgroundColor: '#F5F6F8' }}>
                      <div className="text-sm mb-2 font-semibold" style={{ color: '#1A2A4F', fontFamily: 'PingFang SC, Inter, sans-serif' }}>物流信息</div>
                      <div className="text-sm" style={{ color: '#64748B', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
                        快递单号: {currentOrder.trackingNumber}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer - Only show on login/register pages */}
        {['login', 'register', 'verifying', 'verifyFailed', 'confirmInfo', 'bindPhone'].includes(mode) && (
          <div className="text-center py-8 px-6">
            <p className="text-xs" style={{ color: '#94A3B8', fontFamily: 'PingFang SC, Inter, sans-serif' }}>
              © 2026 LIMRA. All rights reserved.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
