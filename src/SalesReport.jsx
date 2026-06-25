import { useState, useEffect } from 'react';
import axios from 'axios'; 

// Backend API URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function SalesReport() {
  const [sales, setSales] = useState([]);
  const [reportType, setReportType] = useState("daily"); 
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const fetchSalesReport = async () => {
    setLoading(true);
    try {
   
      const res = await axios.get(`${API_URL}/reports/financial`, {
        params: {
          date: dateFilter,
          type: reportType 
        }
      });

      const salesData = res.data.sales || res.data;
      setSales(Array.isArray(salesData) ? salesData : []);
      
    } catch (err) {
      console.error("Sales report ဆွဲယူရာတွင် အမှားအယွင်းရှိနေပါသည်:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalesReport();
  }, [dateFilter, reportType]);


  const totalSales = sales.reduce((sum, s) => sum + (s.totalPrice || 0), 0);
  const cashSales = sales.filter(s => s.paymentMethod === "Cash").reduce((sum, s) => sum + (s.totalPrice || 0), 0);
  const kpaySales = sales.filter(s => s.paymentMethod === "KPay").reduce((sum, s) => sum + (s.totalPrice || 0), 0);

  return (
    <div className="p-4 sm:p-8 bg-slate-50 min-h-screen font-sans">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 sm:mb-10 gap-4 sm:gap-6">
        <div className="w-full md:w-auto">
          <h2 className="text-2xl sm:text-4xl font-black text-slate-800 tracking-tighter italic uppercase">Sales Report</h2>
          <div className="flex gap-1.5 sm:gap-2 mt-3 sm:mt-4">
            {["daily", "monthly", "yearly"].map((type) => (
              <button
                key={type}
                onClick={() => setReportType(type)}
                className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition ${
                  reportType === type ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-400 border'
                }`}
              >
                {type === "daily" ? "ရက်ချုပ်" : type === "monthly" ? "လချုပ်" : "နှစ်ချုပ်"}
              </button>
            ))}
          </div>
        </div>
        
        <div className="w-full md:w-auto bg-white p-2.5 sm:p-2 rounded-xl sm:rounded-2xl shadow-sm flex items-center justify-between md:justify-start gap-4 border">
           <span className="pl-2 sm:pl-4 text-[10px] font-black text-slate-400 uppercase whitespace-nowrap">Select Date:</span>
           <input 
             type="date" 
             value={dateFilter} 
             onChange={e => setDateFilter(e.target.value)}
             className="p-1.5 sm:p-2 rounded-xl border-none font-black text-blue-600 outline-none text-xs sm:text-sm bg-slate-50 sm:bg-transparent" 
           />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-10">
        <div className="bg-white p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-xl border-b-4 sm:border-b-8 border-blue-500">
          <p className="text-slate-400 font-black text-[9px] sm:text-[10px] uppercase tracking-widest mb-1 sm:mb-2">Total {reportType} Revenue</p>
          <h3 className="text-2xl sm:text-4xl font-black text-slate-800">{totalSales.toLocaleString()} <small className="text-xs sm:text-sm italic font-bold">Ks</small></h3>
        </div>
        
        <div className="bg-white p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-xl border-b-4 sm:border-b-8 border-green-500">
          <p className="text-slate-400 font-black text-[9px] sm:text-[10px] uppercase tracking-widest mb-1 sm:mb-2">Cash Total 💵</p>
          <h3 className="text-2xl sm:text-4xl font-black text-green-600">{cashSales.toLocaleString()} <small className="text-xs sm:text-sm italic font-bold">Ks</small></h3>
        </div>
        
        <div className="bg-white p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-xl border-b-4 sm:border-b-8 border-purple-500 sm:col-span-2 md:col-span-1">
          <p className="text-slate-400 font-black text-[9px] sm:text-[10px] uppercase tracking-widest mb-1 sm:mb-2">KPay Total 📱</p>
          <h3 className="text-2xl sm:text-4xl font-black text-purple-600">{kpaySales.toLocaleString()} <small className="text-xs sm:text-sm italic font-bold">Ks</small></h3>
        </div>
      </div>

      <div className="bg-white rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
        
        <div className="hidden md:block">
          <table className="w-full text-left">
            <thead className="bg-slate-900 text-white">
              <tr className="text-[10px] uppercase tracking-[0.2em] font-black">
                <th className="p-6">နေ့စွဲ/အချိန် (DATE & TIME)</th>
                <th className="p-6">စားပွဲ (TABLE)</th>
                <th className="p-6">ပေးချေမှု (PAYMENT)</th>
                <th className="p-6 text-right">ပမာဏ (AMOUNT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan="4" className="text-center py-10 font-bold text-slate-400 uppercase">Loading Data...</td>
                </tr>
              ) : (
                sales.map(s => (
                  <tr key={s._id} className="hover:bg-slate-50 transition">
                    <td className="p-6 font-bold text-slate-500">
                      {s.completedAt ? new Date(s.completedAt).toLocaleDateString() : 'N/A'} 
                      <span className="text-[10px] opacity-50 pl-2">
                        {s.completedAt ? new Date(s.completedAt).toLocaleTimeString() : ''}
                      </span>
                    </td>
                    <td className="p-6 font-black text-slate-800 uppercase tracking-tighter">Table {s.tableNo}</td>
                    <td className="p-6">
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase ${s.paymentMethod === "Cash" ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'}`}>
                        {s.paymentMethod || "N/A"}
                      </span>
                    </td>
                    <td className="p-6 text-right font-black text-lg text-blue-600">{(s.totalPrice || 0).toLocaleString()} Ks</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="block md:hidden p-4 space-y-4 divide-y divide-slate-100">
          {loading ? (
            <p className="text-center py-10 font-bold text-slate-400 text-xs uppercase tracking-widest">Loading Data...</p>
          ) : (
            sales.map((s, idx) => (
              <div key={s._id} className={`flex justify-between items-center ${idx !== 0 ? 'pt-4' : ''}`}>
                <div className="space-y-1">
                  <div className="font-black text-slate-800 text-sm uppercase">Table {s.tableNo}</div>
                  <div className="text-[11px] font-bold text-slate-400">
                    {s.completedAt ? new Date(s.completedAt).toLocaleDateString() : 'N/A'}
                    <span className="pl-1.5 opacity-70">
                      {s.completedAt ? new Date(s.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-col items-end space-y-1.5">
                  <span className="font-black text-blue-600 text-base">{(s.totalPrice || 0).toLocaleString()} Ks</span>
                  <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wide ${
                    s.paymentMethod === "Cash" ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'
                  }`}>
                    {s.paymentMethod || "N/A"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {!loading && sales.length === 0 && (
          <div className="text-center py-16 sm:py-24">
            <p className="font-black text-slate-300 italic uppercase tracking-[0.2em] text-xs sm:text-sm px-4">No records found for this period</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SalesReport;