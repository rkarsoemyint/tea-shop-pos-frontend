import { useState, useEffect } from 'react';
import axios from 'axios';

// Backend API URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function FinancialReport() {

  const getTodayDateString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    return localToday.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [reportData, setReportData] = useState({ sales: [], expenses: [] });
  const [loading, setLoading] = useState(false);


  const fetchFinancialReport = async (date) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/reports/financial`, {
        params: { date: date }
      });
      setReportData(res.data);
    } catch (err) {
      console.error("Financial Report ဆွဲမရပါ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancialReport(selectedDate);
  }, [selectedDate]);


  const totalSales = reportData.sales.reduce((sum, order) => sum + order.totalPrice, 0);
  const totalExpenses = reportData.expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const netProfit = totalSales - totalExpenses; 

  return (
    <div className="p-4 sm:p-8 bg-slate-100 min-h-screen font-sans">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="text-xl sm:text-3xl font-black text-slate-800 uppercase tracking-tighter italic leading-tight">Financial Report (ဘဏ္ဍာရေး အစီရင်ခံစာ)</h2>
          <p className="text-slate-400 font-bold text-xs sm:text-sm mt-1">ဆိုင်၏ ဝင်ငွေ၊ ထွက်ငွေနှင့် အမြတ်စာရင်းများကို ရက်အလိုက် စစ်ဆေးရန်</p>
        </div>
        
        <div className="w-full sm:w-auto bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between sm:justify-start gap-3">
          <span className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">ရက်စွဲရွေးရန်:</span>
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border-none bg-slate-50 p-2 rounded-xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 text-xs sm:text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Total Sales */}
        <div className="bg-white p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 relative overflow-hidden group">
          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">စုစုပေါင်း အရောင်းရငွေ (ဝင်ငွေ)</div>
          <div className="text-2xl sm:text-3xl font-black text-green-600">{totalSales.toLocaleString()} <span className="text-xs sm:text-sm">Ks</span></div>
          <div className="absolute right-4 bottom-2 text-4xl sm:text-5xl opacity-5 group-hover:opacity-10 transition-all">📈</div>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 relative overflow-hidden group">
          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">စုစုပေါင်း အသုံးစရိတ် (ထွက်ငွေ)</div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600">-{totalExpenses.toLocaleString()} <span className="text-xs sm:text-sm">Ks</span></div>
          <div className="absolute right-4 bottom-2 text-4xl sm:text-5xl opacity-5 group-hover:opacity-10 transition-all">📉</div>
        </div>

        <div className={`p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl relative overflow-hidden group border transition-all sm:col-span-2 md:col-span-1 ${
          netProfit >= 0 ? 'bg-slate-900 text-white border-slate-900' : 'bg-rose-50 text-rose-700 border-rose-100'
        }`}>
          <div className={`${netProfit >= 0 ? 'text-slate-400' : 'text-rose-400'} text-[10px] font-black uppercase tracking-widest mb-1`}>
            {netProfit >= 0 ? "အသားတင် အမြတ် (Net Profit)" : "အရှုံးပမာဏ (Net Loss)"}
          </div>
          <div className="text-2xl sm:text-3xl font-black">
            {netProfit.toLocaleString()} <span className="text-xs sm:text-sm">Ks</span>
          </div>
          <div className="absolute right-4 bottom-2 text-4xl sm:text-5xl opacity-10">
            {netProfit >= 0 ? "💰" : "⚠️"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        
        <div className="bg-white rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-5 sm:p-6 border-b bg-slate-50/50">
            <h3 className="font-black text-slate-800 text-sm sm:text-base uppercase">🛒 အရောင်းရငွေ အသေးစိတ် စာရင်း ({reportData.sales.length} ခု)</h3>
          </div>
          
          <div className="overflow-y-auto max-h-[400px]">
            <div className="hidden md:block">
              <table className="w-full text-left">
                <thead className="bg-slate-800 text-white text-[9px] uppercase tracking-widest font-black sticky top-0">
                  <tr>
                    <th className="p-4">Table</th>
                    <th className="p-4">Waiter</th>
                    <th className="p-4">ငွေချေမှု</th>
                    <th className="p-4 text-right">ကျသင့်ငွေ</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-xs font-bold text-slate-600">
                  {reportData.sales.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50 transition">
                      <td className="p-4 font-black text-slate-800">TABLE {order.tableNo}</td>
                      <td className="p-4">{order.waiterName}</td>
                      <td className="p-4">
                        <span className="bg-green-50 text-green-600 px-2 py-0.5 rounded-lg text-[10px] uppercase">
                          {order.paymentMethod || "CASH"}
                        </span>
                      </td>
                      <td className="p-4 text-right text-green-600 font-black">{order.totalPrice.toLocaleString()} Ks</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="block md:hidden p-4 space-y-3 divide-y divide-slate-100">
              {reportData.sales.map((order, idx) => (
                <div key={order._id} className={`flex justify-between items-center ${idx !== 0 ? 'pt-3' : ''}`}>
                  <div className="space-y-0.5">
                    <div className="font-black text-slate-800 text-sm">TABLE {order.tableNo}</div>
                    <div className="text-[11px] font-bold text-slate-400">Waiter: {order.waiterName || 'Staff'}</div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <span className="font-black text-green-600 text-sm">{order.totalPrice.toLocaleString()} Ks</span>
                    <span className="bg-green-50 text-green-600 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider">
                      {order.paymentMethod || "CASH"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {reportData.sales.length === 0 && <p className="p-8 text-center text-slate-300 font-bold text-sm">ယနေ့ရက်စွဲဖြင့် ရောင်းရငွေ မရှိသေးပါ</p>}
          </div>
        </div>

        <div className="bg-white rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-5 sm:p-6 border-b bg-slate-50/50">
            <h3 className="font-black text-slate-800 text-sm sm:text-base uppercase">💸 အသုံးစရိတ် အသေးစိတ် စာရင်း ({reportData.expenses.length} ခု)</h3>
          </div>
          
          <div className="overflow-y-auto max-h-[400px]">
            <div className="hidden md:block">
              <table className="w-full text-left">
                <thead className="bg-slate-800 text-white text-[9px] uppercase tracking-widest font-black sticky top-0">
                  <tr>
                    <th className="p-4">အကြောင်းအရာ</th>
                    <th className="p-4">အမျိုးအစား</th>
                    <th className="p-4 text-right">ကျသင့်ငွေ</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-xs font-bold text-slate-600">
                  {reportData.expenses.map((exp) => (
                    <tr key={exp._id} className="hover:bg-slate-50 transition">
                      <td className="p-4 text-slate-800">{exp.title}</td>
                      <td className="p-4 text-[10px]">
                        <span className="bg-rose-50 text-rose-600 px-2 py-0.5 rounded-lg whitespace-nowrap">{exp.category}</span>
                      </td>
                      <td className="p-4 text-right text-rose-600 font-black">-{exp.amount.toLocaleString()} Ks</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>


            <div className="block md:hidden p-4 space-y-3 divide-y divide-slate-100">
              {reportData.expenses.map((exp, idx) => (
                <div key={exp._id} className={`flex justify-between items-center ${idx !== 0 ? 'pt-3' : ''}`}>
                  <div className="space-y-1">
                    <div className="font-black text-slate-800 text-sm">{exp.title}</div>
                    <span className="inline-block bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded text-[9px] font-black">
                      {exp.category}
                    </span>
                  </div>
                  <span className="font-black text-rose-600 text-sm">-{exp.amount.toLocaleString()} Ks</span>
                </div>
              ))}
            </div>

            {reportData.expenses.length === 0 && <p className="p-8 text-center text-slate-300 font-bold text-sm">ယနေ့ရက်စွဲဖြင့် အသုံးစရိတ် မရှိသေးပါ</p>}
          </div>
        </div>

      </div>

      {loading && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-xs flex items-center justify-center font-black text-slate-600 text-sm z-50">
          <div className="bg-white px-6 py-4 rounded-2xl shadow-xl border flex items-center gap-3">
            <span className="animate-spin text-base">⏳</span> စာရင်းများ တွက်ချက်နေပါသည်...
          </div>
        </div>
      )}

    </div>
  );
}

export default FinancialReport;