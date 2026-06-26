import { useState, useEffect, useRef } from 'react'; 
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import axios from 'axios'; 
import { API_URL } from './config';

import Login from './Login';
import StaffManagement from './StaffManagement';
import CounterDashboard from './CounterDashboard';
import MenuAdmin from './MenuAdmin';
import SalesReport from './SalesReport';
import KitchenDashboard from './KitchenDashboard'; 
import ExpenseAdmin from './ExpenseAdmin'; 
import FinancialReport from './FinancialReport';


function Navbar({ user, logout, isCartOpenMobile }) {
  const [isOpen, setIsOpen] = useState(false);
  if (!user || user.role !== "admin") return null;

  return (
    
    <nav className={`bg-slate-900 text-white p-4 flex justify-between items-center shadow-lg sticky top-0 font-sans transition-all ${isCartOpenMobile ? 'z-30' : 'z-50'}`}>
      
    
      <div className="hidden lg:flex items-center gap-4 font-bold select-none whitespace-nowrap">
        <Link to="/" className="hover:text-blue-400 text-xs sm:text-sm">🏃‍♂️ WAITER</Link>
        <Link to="/counter" className="hover:text-blue-400 text-xs sm:text-sm">📊 COUNTER</Link>
        <Link to="/kitchen" className="hover:text-orange-400 text-xs sm:text-sm">🍳 KITCHEN</Link>
        <Link to="/expenses" className="hover:text-rose-400 text-xs sm:text-sm">💸 EXPENSES</Link>
        <Link to="/financial-summary" className="hover:text-green-400 text-xs sm:text-sm">💰 FINANCE</Link>  
        <Link to="/admin/menu" className="hover:text-orange-400 text-xs sm:text-sm">🍔 MENU</Link>
        <Link to="/admin/staff" className="hover:text-purple-400 text-xs sm:text-sm">👥 STAFF</Link>
        <Link to="/admin/report" className="hover:text-green-400 text-xs sm:text-sm">📈 SALES</Link>
      </div>

      
      <div className="lg:hidden flex items-center">
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="text-white hover:text-blue-400 focus:outline-none p-2 text-xl font-bold"
        >
          {isOpen ? "✖" : "☰"} <span className="text-xs font-black ml-1">MENU</span>
        </button>
      </div>

      
      <div className="flex items-center gap-3 ml-2 border-l border-slate-700 pl-3 flex-shrink-0">
        <div className="hidden md:block text-right">
          <div className="text-sm font-black">{user.staffName}</div>
          <div className="text-[9px] text-blue-400 uppercase tracking-widest font-black">{user.role}</div>
        </div>
        <button onClick={logout} className="bg-rose-600/20 text-rose-500 px-3 py-2 rounded-xl text-[10px] sm:text-xs font-black hover:bg-rose-600 hover:text-white transition-all whitespace-nowrap">
          LOGOUT
        </button>
      </div>

   
      {isOpen && (
        <div className="absolute top-full left-0 right-0 bg-slate-900 border-t border-slate-800 p-4 flex flex-col gap-3 lg:hidden shadow-xl animate-in fade-in slide-in-from-top-5 duration-200">
          <Link to="/" onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-xl font-bold text-sm text-left">🏃‍♂️ WAITER</Link>
          <Link to="/counter" onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-xl font-bold text-sm text-left">📊 COUNTER</Link>
          <Link to="/kitchen" onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-xl font-bold text-sm text-left">🍳 KITCHEN</Link>
          <Link to="/expenses" onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-xl font-bold text-sm text-left">💸 EXPENSES</Link>
          <Link to="/financial-summary" onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-xl font-bold text-sm text-left">💰 FINANCE</Link>  
          <Link to="/admin/menu" onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-xl font-bold text-sm text-left">🍔 MENU</Link>
          <Link to="/admin/staff" onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-xl font-bold text-sm text-left">👥 STAFF</Link>
          <Link to="/admin/report" onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-xl font-bold text-sm text-left">📈 SALES</Link>
          
         
          <div className="md:hidden border-t border-slate-800 pt-3 mt-1 px-2 flex justify-between items-center text-slate-400">
            <span className="text-xs font-bold">Logged in as:</span>
            <span className="text-xs font-black text-blue-400">{user.staffName} ({user.role})</span>
          </div>
        </div>
      )}
    </nav>
  );
}


function WaiterSide({ user, logout, setShowCartMobile, showCartMobile }) {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("အားလုံး");
  const [cart, setCart] = useState([]);
  const [tableNo, setTableNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  

  const previousOrdersRef = useRef([]);

 

  const playNotificationSound = () => {
    try {

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      
      const audioCtx = new AudioContextClass();
      
     
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      
   
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, audioCtx.currentTime); 
      gain1.gain.setValueAtTime(0.4, audioCtx.currentTime); 
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.start();
      osc1.stop(audioCtx.currentTime + 0.12);

      setTimeout(() => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(880, audioCtx.currentTime); 
        gain2.gain.setValueAtTime(0.4, audioCtx.currentTime);
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.start();
        osc2.stop(audioCtx.currentTime + 0.25);
      }, 150);

    } catch (error) {
      console.error("Audio စနစ် ချို့ယွင်းချက်:", error);
    }
  };

  const fetchData = async () => {
    try {
      const resMenu = await axios.get(`${API_URL}/menu`);
      setMenuItems(resMenu.data);

      const resCat = await axios.get(`${API_URL}/categories`);
      setCategories(["အားလုံး", ...resCat.data.map(c => c.name)]);

      const resOrders = await axios.get(`${API_URL}/orders`);
      const activeOrders = resOrders.data.filter(o => ['pending', 'cooking', 'ready'].includes(o.status));
      
      
      activeOrders.forEach(newOrder => {
        const oldOrder = previousOrdersRef.current.find(o => o._id === newOrder._id);
        
       
        if (oldOrder && oldOrder.status !== 'ready' && newOrder.status === 'ready') {
          playNotificationSound(); 
        }
      });

   
      previousOrdersRef.current = activeOrders;
      setMyOrders(activeOrders);
    } catch (err) {
      console.error("Data ဆွဲထုတ်ရာတွင် အမှားအယွင်းရှိနေပါသည်");
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4500);
    return () => clearInterval(interval);
  }, []);

  const filteredItems = selectedCategory === "အားလုံး" 
    ? menuItems 
    : menuItems.filter(item => String(item.category).trim() === String(selectedCategory).trim());

  const addToCart = (item) => {
    const existing = cart.find(i => i._id === item._id); 
    if (existing) {
      setCart(cart.map(i => i._id === item._id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    const existing = cart.find(i => i._id === itemId);
    if (existing && existing.qty > 1) {
      setCart(cart.map(i => i._id === itemId ? { ...i, qty: i.qty - 1 } : i));
    } else {
      const updatedCart = cart.filter(i => i._id !== itemId);
      setCart(updatedCart);
      if (updatedCart.length === 0) setShowCartMobile(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0 || !tableNo) return;
    setLoading(true);
    try {
      await axios.post(`${API_URL}/orders`, {
        tableNo: tableNo.toUpperCase(),
        items: cart,
        totalPrice: cart.reduce((s, i) => s + (i.price * i.qty), 0),
        status: "pending",
        waiterName: user.staffName,
      });
      alert("✅ အော်ဒါ မီးဖိုချောင်သို့ ပို့ပြီးပါပြီ!");
      setCart([]); setTableNo("");
      setShowCartMobile(false);
      fetchData();
    } catch (e) { alert("❌ အော်ဒါတင်မရပါ"); } finally { setLoading(false); }
  };

  const cartTotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    
    <div 
      className="flex h-[calc(100vh-64px)] bg-slate-50 font-sans relative overflow-hidden"
      onClick={() => {
        const context = new (window.AudioContext || window.webkitAudioContext)();
        if (context.state === 'suspended') context.resume();
      }}
    >
      
      <div className="w-full lg:w-2/3 p-4 sm:p-6 overflow-y-auto pb-24 lg:pb-6">
        <div className="flex justify-between items-center mb-6">
           <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight italic">TEA SHOP POS</h1>
           {user.role !== "admin" && (
             <button onClick={logout} className="text-rose-500 font-black text-[9px] border-2 border-rose-100 px-3 py-1.5 rounded-2xl hover:bg-rose-50 transition uppercase tracking-widest">Logout</button>
           )}
        </div>
        
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none select-none">
          {categories.map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-xl whitespace-nowrap font-black text-xs transition-all ${selectedCategory === cat ? 'bg-slate-800 text-white shadow-lg scale-105' : 'bg-white text-slate-400 hover:bg-slate-100 uppercase tracking-widest'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
          {filteredItems.map(item => (
            <button key={item._id} onClick={() => addToCart(item)} disabled={!item.available}
              className={`p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-sm border-2 border-transparent transition-all active:scale-95 group text-left relative overflow-hidden ${
                item.available ? 'bg-white hover:border-blue-500 hover:shadow-xl' : 'bg-slate-100 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="font-black text-slate-800 group-hover:text-blue-600 transition-colors leading-tight mb-1 text-base sm:text-lg min-h-[40px] line-clamp-2">{item.name}</div>
              <div className="text-blue-600 font-black text-lg sm:text-xl">{item.price.toLocaleString()} <small className="text-[10px] opacity-60">Ks</small></div>
              {!item.available && <div className="text-[9px] bg-rose-500 text-white px-2 py-0.5 rounded absolute right-2 top-2 font-black uppercase">หมด</div>}
              <div className="absolute right-[-8px] bottom-[-8px] text-4xl sm:text-5xl opacity-5 group-hover:opacity-10 transition-all rotate-12">🍵</div>
            </button>
          ))}
        </div>
      </div>

      <div className={`
        fixed lg:static inset-y-0 right-0 z-40 w-full sm:w-[400px] lg:w-1/3 bg-white border-l border-slate-200 shadow-2xl flex flex-col transition-transform duration-300
        ${showCartMobile ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
      
        <div className="p-4 sm:p-6 border-b font-black text-lg sm:text-xl text-slate-800 flex justify-between items-center bg-slate-50/50">
          <span className="tracking-tighter uppercase">Current Order ({cartCount})</span>
          <div className="flex gap-2">
            {cart.length > 0 && <button onClick={() => setCart([])} className="text-[9px] bg-rose-100 text-rose-600 px-2.5 py-1.5 rounded-xl uppercase font-black tracking-widest">Clear</button>}
            <button onClick={() => setShowCartMobile(false)} className="lg:hidden text-[9px] bg-slate-100 text-slate-500 px-2.5 py-1.5 rounded-xl uppercase font-black tracking-widest">ပိတ်ရန်</button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {cart.length === 0 && (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">🛒</p>
              <p className="text-slate-300 font-bold text-xs uppercase tracking-widest">No items selected</p>
            </div>
          )}
          {cart.map(item => (
            <div key={item._id} className="flex flex-col border-b border-slate-50 pb-3 animate-in fade-in duration-200">
              <div className="flex justify-between font-black text-slate-700 text-base">
                <span className="line-clamp-1">{item.name}</span>
                <span className="text-blue-600">{(item.price * item.qty).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <button onClick={() => removeFromCart(item._id)} className="w-8 h-8 rounded-lg bg-slate-100 font-black text-lg hover:bg-rose-100 hover:text-rose-600 transition-colors">-</button>
                <span className="font-black text-base w-6 text-center">{item.qty}</span>
                <button onClick={() => addToCart(item)} className="w-8 h-8 rounded-lg bg-slate-100 font-black text-lg hover:bg-blue-100 hover:text-blue-600 transition-colors">+</button>
              </div>
            </div>
          ))}

          {myOrders.length > 0 && (
            <div className="mt-8 pt-4 border-t-2 border-dashed border-slate-100">
              <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Kitchen Status</h4>
              <div className="grid grid-cols-1 gap-2">
                {myOrders.map(o => (
                  <div key={o._id} className={`flex justify-between p-3 rounded-xl text-[11px] font-black transition-all ${
                    o.status === 'ready' ? 'bg-green-500 text-white shadow-md animate-bounce' : 
                    o.status === 'cooking' ? 'bg-orange-100 text-orange-600 border border-orange-200' : 
                    'bg-slate-50 text-slate-400'
                  }`}>
                    <span className="uppercase">Table: {o.tableNo}</span>
                    <span className="uppercase tracking-widest">
                      {o.status === 'ready' ? 'READY ✨' : o.status === 'cooking' ? 'COOKING...' : 'PENDING'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 border-t-2 border-slate-100 bg-slate-50/80 space-y-3">
          <input type="text" value={tableNo} onChange={(e) => setTableNo(e.target.value)}
            placeholder="TABLE NO (T-01)" className="w-full border-none rounded-xl px-4 py-3 outline-none focus:ring-4 focus:ring-blue-100 font-black text-center text-xl bg-white shadow-inner uppercase"
          />
          <div className="flex justify-between text-2xl font-black px-1">
            <span className="text-slate-300 text-[10px] uppercase self-center tracking-widest">Total Bill</span>
            <span className="text-slate-800">{cartTotal.toLocaleString()} <small className="text-xs">Ks</small></span>
          </div>
          <button onClick={handlePlaceOrder} disabled={cart.length === 0 || !tableNo || loading}
            className={`w-full py-4 rounded-xl font-black text-lg transition-all shadow-lg ${cart.length === 0 || !tableNo || loading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-blue-100'}`}
          >
            {loading ? "SENDING..." : "CONFIRM ORDER"}
          </button>
        </div>
      </div>

      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-4 inset-x-4 z-30 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <button 
            onClick={() => setShowCartMobile(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black p-4 rounded-2xl flex justify-between items-center shadow-2xl shadow-blue-300"
          >
            <div className="flex items-center gap-3">
              <span className="bg-white/20 px-2.5 py-1 rounded-lg text-xs">{cartCount}</span>
              <span className="text-sm uppercase tracking-wider">ခြင်းတောင်းကြည့်ရန်</span>
            </div>
            <span className="text-lg">{cartTotal.toLocaleString()} Ks ➡️</span>
          </button>
        </div>
      )}

    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")));
  

  const [showCartMobile, setShowCartMobile] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
      
        <Navbar user={user} logout={handleLogout} isCartOpenMobile={showCartMobile} />
        <Routes>
          {!user ? (
            <Route path="*" element={<Login setUser={setUser} />} />
          ) : (
            <>
              {user.role === "kitchen" ? (
                <Route path="*" element={<KitchenDashboard user={user} logout={handleLogout} />} />
              ) : (
                <>
              
                  <Route path="/" element={<WaiterSide user={user} logout={handleLogout} showCartMobile={showCartMobile} setShowCartMobile={setShowCartMobile} />} />
                  <Route path="/kitchen" element={<KitchenDashboard user={user} logout={handleLogout} />} />
    
                  <Route path="/counter" element={user.role === "admin" ? <CounterDashboard user={user} logout={handleLogout} /> : <Navigate to="/" />} />
                  <Route path="/admin/menu" element={user.role === "admin" ? <MenuAdmin user={user} logout={handleLogout} /> : <Navigate to="/" />} />
                  <Route path="/admin/staff" element={user.role === "admin" ? <StaffManagement user={user} logout={handleLogout} /> : <Navigate to="/" />} />
                  <Route path="/admin/report" element={user.role === "admin" ? <SalesReport user={user} logout={handleLogout} /> : <Navigate to="/" />} />
                  <Route path="/expenses" element={user.role === "admin" ? <ExpenseAdmin /> : <Navigate to="/" />} />
                  <Route path="/financial-summary" element={user.role === "admin" ? <FinancialReport /> : <Navigate to="/" />} />
                </>
              )}
            </>
          )}
        </Routes>
      </div>
    </Router>
  );
}

export default App;