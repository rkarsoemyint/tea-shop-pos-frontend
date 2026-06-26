import { useState, useEffect } from 'react';
import axios from 'axios'; 
import { API_URL } from './config';

function CounterDashboard() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [activeInvoice, setActiveInvoice] = useState(null);

  // Orders ဆွဲထုတ်ခြင်း
  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders`);
      setOrders(res.data);
      
      // လက်ရှိ ရွေးထားတဲ့ အော်ဒါ ရှိနေရင်...
      if (selectedOrder) {
        const updated = res.data.find(o => o._id === selectedOrder._id);
        // တကယ်လို့ အော်ဒါက paid ဖြစ်သွားပြီဆိုရင် Panel ကို အတင်းပိတ်ခိုင်းမယ် (သို့မဟုတ် updated data ကိုပဲ ထည့်မယ်)
        if (updated) {
          setSelectedOrder(updated);
        }
      }
    } catch (err) {
      console.error("Orders ဆွဲမရပါ");
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 4000); 
    return () => clearInterval(interval);
  }, [selectedOrder]);

  // ပရင့်ထုတ်ခြင်း လုပ်ဆောင်ချက်
  useEffect(() => {
    if (activeInvoice) {
      window.print();
      setActiveInvoice(null); 
    }
  }, [activeInvoice]);

  // မရှင်းရသေးတဲ့ အော်ဒါများကိုပဲ Dashboard မှာ ပြရန်
  const activeOrders = orders.filter(o => o.status !== "paid");

  // ငွေရှင်းခြင်း လုပ်ဆောင်ချက်
  const handleCheckout = async () => {
    if (!selectedOrder) return;
    
    try {
      const completedTime = new Date();
      
      await axios.put(`${API_URL}/orders/${selectedOrder._id}`, {
        status: "paid",
        paymentMethod: paymentMethod,
        completedAt: completedTime
      });
      
      // ပြန်ထုတ်မယ့် Voucher Invoice အတွက် Data အရင်ထည့်မယ်
      setActiveInvoice({
        ...selectedOrder,
        paymentMethod: paymentMethod,
        completedAt: completedTime
      });

      // 🔥 BUG FIX: ငွေရှင်းပြီးတာနဲ့ selectedOrder ကို ချက်ချင်း ရှင်းထုတ်ပြီး Panel ပိတ်မယ်
      setSelectedOrder(null);
      
      // Data ပြန်ဆွဲမယ်
      await fetchOrders();
    } catch (err) {
      alert("❌ Ngwe Shin Yar Dwin Ah Mhar Shi Par The");
    }
  };

  // 🔥 BUG FIX: ခလုတ်နှိပ်ပြီး အတင်းပိတ်ချင်တဲ့အခါ သုံးမယ့် Explicit Function
  const closePanel = () => {
    setSelectedOrder(null);
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] bg-slate-100 font-sans relative overflow-hidden">
      
      {/* 📊 ဘယ်ဘက်ခြမ်း - အော်ဒါကတ်များ */}
      <div className="w-full lg:w-2/3 p-4 sm:p-6 overflow-y-auto h-full pb-20 lg:pb-6">
        <h2 className="text-xl sm:text-2xl font-black text-slate-800 mb-6 uppercase tracking-tight italic">Counter Dashboard (ငွေကိုင်မျက်နှာပြင်)</h2>
        
        {activeOrders.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-10 sm:p-12 text-center shadow-sm border border-slate-200/60">
            <p className="text-4xl sm:text-5xl mb-3">☕</p>
            <p className="font-bold text-slate-400 uppercase tracking-widest text-xs sm:text-sm">လောလောဆယ် ရှင်းရန် အော်ဒါမရှိသေးပါ</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {activeOrders.map(order => (
              <button 
                key={order._id} 
                onClick={() => setSelectedOrder(order)}
                className={`p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-sm text-left transition-all relative overflow-hidden border-2 bg-white active:scale-95 ${
                  selectedOrder?._id === order._id ? 'border-blue-600 shadow-xl scale-102' : 'border-transparent hover:border-slate-300'
                }`}
              >
                <div className="flex justify-between items-center mb-3 sm:mb-4">
                  <span className="text-base sm:text-lg font-black text-slate-800">T-{order.tableNo}</span>
                  <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-wider ${
                    order.status === 'ready' ? 'bg-green-100 text-green-600 animate-pulse' :
                    order.status === 'cooking' ? 'bg-orange-100 text-orange-600' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {order.status}
                  </span>
                </div>
                
                <div className="text-slate-400 text-[11px] sm:text-xs font-bold space-y-0.5">
                  <div>{order.items.reduce((s, i) => s + i.qty, 0)} ပွဲ</div>
                  <div className="text-slate-800 text-base sm:text-lg font-black mt-1">{order.totalPrice.toLocaleString()} Ks</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 🧾 ညာဘက်ခြမ်း - ငွေရှင်းမည့် Slide Panel (Mobile မှာ အောက်က တက်လာမည်) */}
      <div className={`
        fixed lg:static inset-x-0 bottom-0 lg:inset-y-0 right-0 z-50 w-full lg:w-1/3 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 shadow-2xl flex flex-col transition-transform duration-300 rounded-t-[2rem] lg:rounded-t-none h-[85vh] lg:h-full
        ${(selectedOrder && selectedOrder.status !== "paid") ? 'translate-y-0 lg:translate-y-0' : 'translate-y-full lg:translate-x-full lg:translate-y-0'}
      `}>
        {selectedOrder ? (
          <div className="flex flex-col h-full overflow-hidden">
          
            {/* Panel Header */}
            <div className="p-5 sm:p-6 border-b bg-slate-50/50 flex justify-between items-center">
              <div>
                <h3 className="font-black text-lg sm:text-xl text-slate-800">TABLE: {selectedOrder.tableNo}</h3>
                <p className="text-[10px] text-slate-400 font-bold">Waiter: {selectedOrder.waiterName || 'Staff'}</p>
              </div>
              {/* ပြင်ဆင်ထားသော ပိတ်ရန် ခလုတ် */}
              <button 
                onClick={closePanel} 
                className="text-slate-400 hover:text-rose-600 text-sm font-black bg-slate-100 px-3 py-1.5 rounded-xl transition-colors active:scale-95"
              >
                ပိတ်ရန် ×
              </button>
            </div>

            {/* Order Items List */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center border-b border-slate-50 pb-3">
                  <div>
                    <div className="font-black text-slate-800 text-sm sm:text-base leading-tight">{item.name}</div>
                    <div className="text-xs text-slate-400 font-bold mt-0.5">{item.price.toLocaleString()} Ks × {item.qty}</div>
                  </div>
                  <div className="font-black text-slate-700 text-sm sm:text-base whitespace-nowrap">
                    {(item.price * item.qty).toLocaleString()} Ks
                  </div>
                </div>
              ))}
            </div>

            {/* Checkout Area */}
            <div className="p-5 sm:p-6 border-t-2 border-slate-100 bg-slate-50/80 space-y-4 sm:space-y-5">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">ငွေချေမှုပုံစံ</label>
                <div className="grid grid-cols-2 gap-2">
                  {["CASH", "KPay / Wave"].map(method => (
                    <button 
                      key={method} 
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-3 rounded-xl font-black text-xs transition-all border-2 ${
                        paymentMethod === method 
                          ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                          : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between text-2xl sm:text-3xl font-black px-1">
                <span className="text-slate-400 text-[10px] sm:text-xs uppercase self-center tracking-widest">စုစုပေါင်း ကျသင့်ငွေ</span>
                <span className="text-blue-600 whitespace-nowrap">{selectedOrder.totalPrice.toLocaleString()} <small className="text-xs sm:text-sm">Ks</small></span>
              </div>

              <button 
                onClick={handleCheckout}
                className="w-full py-4 sm:py-5 bg-green-600 hover:bg-green-700 text-white rounded-xl sm:rounded-[1.5rem] font-black text-base sm:text-xl transition-all shadow-xl shadow-green-100 active:scale-95"
              >
                PAID & CHECKOUT (ငွေသိမ်းမည်)
              </button>
            </div>
          </div>
        ) : (
          <div className="hidden lg:flex m-auto flex-col items-center p-6">
            <p className="text-5xl mb-4">🧾</p>
            <p className="text-slate-300 font-bold text-sm text-center uppercase tracking-widest leading-relaxed">Bill အသေးစိတ်ကြည့်ရန် <br/> စားပွဲခုံတစ်ခု ရွေးချယ်ပါ</p>
          </div>
        )}
      </div>

      {/* 🖨️ Voucher Print Layout */}
      {activeInvoice && (
        <div className="print-container fixed inset-0 bg-white z-[9999] block font-sans text-black p-4 w-[80mm] mx-auto text-xs">
          <style>{`
            @media screen {
              .print-container { display: none !important; }
            }
            @media print {
              html, body, #root, body * {
                visibility: hidden !important;
              }
              .print-container, .print-container * {
                visibility: visible !important;
              }
              .print-container { 
                position: absolute !important; 
                left: 0 !important;
                top: 0 !important;
                width: 80mm !important; 
                display: block !important; 
                margin: 0 !important;
                padding: 4mm !important; 
                box-sizing: border-box !important;
                background: #ffffff !important;
              }
              .print-container ~ .print-container {
                display: none !important;
              }
            }
            @page { 
              size: 80mm auto; 
              margin: 0; 
            }
          `}</style>

          <div className="text-center mb-4">
            <h2 className="text-xl font-bold uppercase tracking-tight text-black">TEA SHOP POS</h2>
            <p className="text-[10px] text-black">ရန်ကုန်မြို့၊ ကမာရွတ်မြို့နယ်</p>
            <p className="text-[10px] text-black">ဖုန်း - 09-XXXXXXX</p>
            <div className="border-b border-dashed my-2 border-black"></div>
          </div>

          <div className="space-y-1 text-[11px] mb-3 text-black">
            <div><b>Voucher No:</b> #{activeInvoice._id?.slice(-6).toUpperCase()}</div>
            <div><b>Date:</b> {new Date(activeInvoice.completedAt).toLocaleString()}</div>
            <div><b>Table:</b> TABLE {activeInvoice.tableNo}</div>
            <div><b>Waiter:</b> {activeInvoice.waiterName || 'Staff'}</div>
            <div><b>Payment:</b> {activeInvoice.paymentMethod}</div>
          </div>

          <table className="w-full text-left text-[11px] mb-3 text-black">
            <thead>
              <tr className="border-b border-dashed font-bold border-black">
                <th className="pb-1 text-black">Item</th>
                <th className="pb-1 text-center text-black">Qty</th>
                <th className="pb-1 text-right text-black">Amount</th>
              </tr>
            </thead>
            <tbody>
              {activeInvoice.items.map((item, idx) => (
                <tr key={idx} className="align-top">
                  <td className="py-1 text-black">{item.name}</td>
                  <td className="py-1 text-center text-black">{item.qty}</td>
                  <td className="py-1 text-right text-black">{(item.price * item.qty).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-dashed pt-2 space-y-1 text-right font-bold text-[12px] text-black border-black">
            <div className="flex justify-between text-black">
              <span className="text-black">Total Bill:</span>
              <span className="text-black">{activeInvoice.totalPrice.toLocaleString()} Ks</span>
            </div>
            <div className="border-b border-dashed my-2 border-black"></div>
            <div className="text-[10px] text-center font-normal mt-4 italic text-black">
              --- Thank You! Come Again ---
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default CounterDashboard;