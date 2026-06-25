import { useState, useEffect } from 'react';
import axios from 'axios';

// Backend API URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function KitchenDashboard({ user, logout }) {
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders`);

      const kitchenOrders = res.data.filter(o => o.status === 'pending' || o.status === 'cooking');
      setOrders(kitchenOrders);
    } catch (err) {
      console.error("Kitchen Orders ဆွဲမရပါ");
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 4000); 
    return () => clearInterval(interval);
  }, []);


  const updateStatus = async (id, nextStatus) => {
    try {
      await axios.put(`${API_URL}/orders/${id}`, { status: nextStatus });
      fetchOrders(); 
    } catch (err) {
      alert("❌ အခြေအနေ ပြောင်းလဲရာတွင် အမှားအယွင်းရှိပါသည်");
    }
  };

  return (
    <div className="p-4 sm:p-8 bg-slate-100 min-h-screen font-sans">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="text-xl sm:text-3xl font-black text-slate-800 uppercase tracking-tighter italic leading-tight">Kitchen Dashboard (မီးဖိုချောင်မျက်နှာပြင်)</h2>
          <p className="text-slate-400 font-bold text-xs sm:text-sm mt-1">လက်ရှိပြင်ဆင်ရန် ကျန်ရှိနေသော ဟင်းပွဲအော်ဒါများ စာရင်း</p>
        </div>
        {user && user.role !== "admin" && (
          <button onClick={logout} className="w-full sm:w-auto bg-rose-600 text-white px-5 py-3 rounded-xl sm:rounded-2xl font-black text-xs hover:bg-rose-700 transition shadow-md tracking-wider">
            LOGOUT
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-[1.5rem] sm:rounded-[2rem] p-10 sm:p-16 text-center shadow-xl max-w-lg mx-auto border border-slate-100 mt-10">
          <p className="text-5xl sm:text-6xl mb-4 animate-bounce">🍳</p>
          <p className="font-black text-slate-400 uppercase tracking-widest text-xs sm:text-sm">လောလောဆယ် ပြင်ဆင်ရန် အော်ဒါမရှိသေးပါ</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {orders.map(order => (
            <div 
              key={order._id} 
              className={`bg-white rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-6 shadow-xl border-2 transition-all flex flex-col justify-between ${
                order.status === 'cooking' ? 'border-orange-400 ring-4 ring-orange-50' : 'border-slate-100'
              }`}
            >
              {/* Card Header */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                <div>
                  <span className="text-xl sm:text-2xl font-black text-slate-800">TABLE {order.tableNo}</span>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">Waiter: {order.waiterName || 'Staff'}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${
                  order.status === 'cooking' ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {order.status === 'cooking' ? 'COOKING...' : 'PENDING'}
                </span>
              </div>

              <div className="space-y-3 flex-1 mb-6">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start font-bold text-slate-700 text-sm sm:text-base gap-2">
                    <div className="flex items-start gap-2">
                      <span className="text-blue-500 font-black whitespace-nowrap">× {item.qty}</span>
                      <span className="break-words">{item.name}</span>
                    </div>
                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-md text-slate-500 h-fit whitespace-nowrap">{item.category}</span>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-4 border-t border-slate-100">
                {order.status === 'pending' ? (
                  <button 
                    onClick={() => updateStatus(order._id, 'cooking')}
                    className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm transition shadow-lg shadow-orange-100 flex items-center justify-center gap-1"
                  >
                    <span>👨‍🍳</span> START COOKING (စတင်ချက်ပြုတ်မည်)
                  </button>
                ) : (
                  <button 
                    onClick={() => updateStatus(order._id, 'ready')}
                    className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm transition shadow-lg shadow-green-100 animate-in fade-in flex items-center justify-center gap-1"
                  >
                    <span>✨</span> MARK AS READY (ပြင်ဆင်ပြီးပါပြီ)
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default KitchenDashboard;