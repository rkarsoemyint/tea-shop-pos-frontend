import { useState, useEffect } from 'react';
import axios from 'axios';

// Backend API URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function ExpenseAdmin() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("အထွေထွေ");
  
  const [customCategory, setCustomCategory] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  
  const [loading, setLoading] = useState(false);


  const fetchExpenses = async () => {
    try {
      const res = await axios.get(`${API_URL}/expenses`);
      setExpenses(res.data);
    } catch (err) {
      console.error("Expenses ဆွဲမရပါ");
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const defaultCategories = ["အထွေထွေ", "ကုန်ကြမ်း", "ဆိုင်လစာ/ဝန်ထမ်း", "မီး/ရေ/လိုင်း"];
  const dynamicCategories = Array.from(
    new Set([...defaultCategories, ...expenses.map(e => e.category).filter(Boolean)])
  );


  const handleCategoryChange = (e) => {
    const val = e.target.value;
    if (val === "NEW_CATEGORY") {
      setIsCustom(true);
      setCategory(""); 
    } else {
      setIsCustom(false);
      setCategory(val);
    }
  };


  const handleAddExpense = async (e) => {
    e.preventDefault();
    

    const finalCategory = isCustom ? customCategory.trim() : category;

    if (!title.trim() || !amount || !finalCategory) {
      alert("⚠️ အချက်အလက်များ ပြည့်စုံစွာ ဖြည့်စွက်ပေးပါ");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/expenses`, {
        title: title.trim(),
        amount: Number(amount),
        category: finalCategory
      });

      setTitle("");
      setAmount("");
      setCategory("အထွေထွေ");
      setCustomCategory("");
      setIsCustom(false);
      
      fetchExpenses(); 
      alert("✅ အသုံးစရိတ် မှတ်တမ်းတင်ခြင်း အောင်မြင်ပါသည်");
    } catch (err) {
      alert("❌ မှတ်တမ်းတင်ရာတွင် အမှားအယွင်းရှိပါသည်");
    } finally {
      loading ? null : setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("ဤအသုံးစရိတ်မှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?")) {
      try {
        await axios.delete(`${API_URL}/expenses/${id}`);
        fetchExpenses(); // Table ကို Auto refresh ချရန်
        alert("✅ ဖျက်သိမ်းပြီးပါပြီ");
      } catch (err) {
        alert("❌ ဖျက်မရပါ - " + err.message);
      }
    }
  };

  return (
    <div className="p-4 sm:p-8 bg-slate-100 min-h-screen font-sans">
      <h2 className="text-xl sm:text-3xl font-black text-slate-800 mb-6 sm:mb-8 uppercase tracking-tighter italic">Expense Management (အသုံးစရိတ် စီမံခန့်ခွဲမှု)</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        <div className="bg-white p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 h-fit lg:sticky lg:top-24">
          <h3 className="font-black text-base sm:text-lg mb-4 sm:mb-6 text-rose-600">အသုံးစရိတ်အသစ် ထည့်ရန်</h3>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">အကြောင်းအရာ</label>
              <input type="text" placeholder="ဥပမာ - ကော်ဖီမုန့်ဝယ်ခြင်း" value={title} 
                onChange={e => setTitle(e.target.value)}
                className="w-full p-3.5 sm:p-4 bg-slate-50 rounded-xl sm:rounded-2xl border-none focus:ring-2 focus:ring-rose-500 font-bold outline-none text-sm" />
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">ပမာဏ (Ks)</label>
              <input type="number" placeholder="ဈေးနှုန်း" value={amount} 
                onChange={e => setAmount(e.target.value)}
                className="w-full p-3.5 sm:p-4 bg-slate-50 rounded-xl sm:rounded-2xl border-none focus:ring-2 focus:ring-rose-500 font-bold outline-none text-sm" />
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">အမျိုးအစား</label>
              <select 
                value={isCustom ? "NEW_CATEGORY" : category} 
                onChange={handleCategoryChange}
                className="w-full p-3.5 sm:p-4 bg-slate-50 rounded-xl sm:rounded-2xl border-none focus:ring-2 focus:ring-rose-500 font-bold outline-none text-sm"
              >
                {dynamicCategories.map((cat, index) => (
                  <option key={index} value={cat}>{cat}</option>
                ))}
                <option value="NEW_CATEGORY" className="text-rose-600 font-black">+ အမျိုးအစားအသစ် ထည့်ရန်...</option>
              </select>
            </div>

            {isCustom && (
              <div className="animate-in slide-in-from-top-2 duration-200">
                <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest block mb-1">အမျိုးအစားအသစ် အမည်ရိုက်ထည့်ရန်</label>
                <input 
                  type="text" 
                  placeholder="ဥပမာ - အိုင်တီ / စက်ပစ္စည်းစရိတ်" 
                  value={customCategory} 
                  onChange={e => setCustomCategory(e.target.value)}
                  className="w-full p-3.5 sm:p-4 bg-rose-50/50 rounded-xl sm:rounded-2xl border-2 border-rose-100 focus:border-rose-500 font-bold outline-none text-sm" 
                />
              </div>
            )}

            <button disabled={loading}
              className={`w-full py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-black transition shadow-lg text-sm sm:text-base ${
                loading ? 'bg-slate-200 text-slate-400' : 'bg-rose-600 text-white hover:bg-rose-700 shadow-rose-100'
              }`}>
              {loading ? "SAVING..." : "SAVE EXPENSE"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden h-fit">
          
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-800 text-white">
                <tr className="text-[10px] uppercase tracking-widest font-black">
                  <th className="p-5 sm:p-6">အကြောင်းအရာ</th>
                  <th className="p-5 sm:p-6">အမျိုးအစား</th>
                  <th className="p-5 sm:p-6">ကျသင့်ငွေ</th>
                  <th className="p-5 sm:p-6">ရက်စွဲ</th>
                  <th className="p-5 sm:p-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {expenses.map(exp => (
                  <tr key={exp._id} className="hover:bg-slate-50 transition font-bold text-slate-700 text-sm">
                    <td className="p-5 sm:p-6">{exp.title}</td>
                    <td className="p-5 sm:p-6 text-xs">
                      <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded-full whitespace-nowrap">{exp.category}</span>
                    </td>
                    <td className="p-5 sm:p-6 text-rose-600 whitespace-nowrap">-{exp.amount.toLocaleString()} Ks</td>
                    <td className="p-5 sm:p-6 text-slate-400 text-xs whitespace-nowrap">
                      {exp.createdAt ? new Date(exp.createdAt).toLocaleDateString('en-GB') : "ယနေ့"}
                    </td>
                    <td className="p-5 sm:p-6 text-right">
                      <button onClick={() => handleDelete(exp._id)} className="text-slate-300 hover:text-rose-600 p-2 text-sm transition-colors">🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="block md:hidden p-4 space-y-3 divide-y divide-slate-100">
            {expenses.map((exp, index) => (
              <div key={exp._id} className={`flex justify-between items-center ${index !== 0 ? 'pt-3' : ''}`}>
                <div className="space-y-1">
                  <div className="font-black text-slate-800 text-sm">{exp.title}</div>
                  <div className="flex items-center space-x-2 text-[11px] font-bold">
                    <span className="text-slate-400">
                      {exp.createdAt ? new Date(exp.createdAt).toLocaleDateString('en-GB') : "ယနေ့"}
                    </span>
                    <span className="text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md">{exp.category}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="font-black text-rose-600 text-sm">-{exp.amount.toLocaleString()} Ks</span>
                  <button onClick={() => handleDelete(exp._id)} className="text-slate-300 active:text-rose-600 p-1.5 text-xs bg-slate-50 rounded-lg">🗑️</button>
                </div>
              </div>
            ))}
          </div>

          {expenses.length === 0 && (
            <p className="p-10 text-center font-bold text-slate-300 text-sm">အသုံးစရိတ် မှတ်တမ်းမရှိသေးပါ</p>
          )}
        </div>

      </div>
    </div>
  );
}

export default ExpenseAdmin;