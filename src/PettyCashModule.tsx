import React, { useState } from "react";

interface CashOutItem {
  id: number;
  reason: string;
  amount: number;
  timestamp: string;
}

export default function PettyCashModule() {
  const [startingFund, setStartingFund] = useState<string>("1000");
  const [totalSales, setTotalSales] = useState<string>("");
  
  // Para sa paglabas ng pera na may reason at amount
  const [cashOutReason, setCashOutReason] = useState("");
  const [cashOutAmount, setCashOutAmount] = useState("");
  const [cashOutList, setCashOutList] = useState<CashOutItem[]>([]);

  // Denominations state
  const [counts, setCounts] = useState<{ [key: number]: string }>({
    1: "", 5: "", 10: "", 20: "", 50: "", 100: "", 200: "", 500: "", 1000: ""
  });

  const handleCountChange = (denom: number, value: string) => {
    setCounts((prev) => ({ ...prev, [denom]: value }));
  };

  const handleAddCashOut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashOutReason.trim() || !cashOutAmount) return;

    const newItem: CashOutItem = {
      id: Date.now(),
      reason: cashOutReason.trim(),
      amount: parseFloat(cashOutAmount) || 0,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setCashOutList((prev) => [newItem, ...prev]);
    setCashOutReason("");
    setCashOutAmount("");
  };

  const handleDeleteCashOut = (id: number) => {
    setCashOutList((prev) => prev.filter((item) => item.id !== id));
  };

  // Computations
  const totalCountedCash = Object.entries(counts).reduce((sum, [denom, qty]) => {
    return sum + Number(denom) * (parseFloat(qty) || 0);
  }, 0);

  const parsedStartingFund = parseFloat(startingFund) || 0;
  const parsedTotalSales = parseFloat(totalSales) || 0;
  
  const totalCashOutExpenses = cashOutList.reduce((sum, item) => sum + item.amount, 0);

  // Expected cash sa drawer = Starting Fund + Sales - Cash Out
  const expectedCashInDrawer = parsedStartingFund + parsedTotalSales - totalCashOutExpenses;
  const variance = totalCountedCash - expectedCashInDrawer;

  const handleReset = () => {
    setStartingFund("1000");
    setTotalSales("");
    setCashOutList([]);
    setCounts({ 1: "", 5: "", 10: "", 20: "", 50: "", 100: "", 200: "", 500: "", 1000: "" });
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-xl space-y-6 text-gray-100">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          💰 End-of-Shift Cash Count & Expenses
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          I-encode ang benta, ilista ang mga pinaggamitan ng pera sa kaha, at bilangin ang actual cash.
        </p>
      </div>

      {/* Basic Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Starting Fund (Sukli sa Umaga)</label>
          <input
            type="number"
            value={startingFund}
            onChange={(e) => setStartingFund(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500 font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Total Sales (Benta mula sa POS)</label>
          <input
            type="number"
            value={totalSales}
            onChange={(e) => setTotalSales(e.target.value)}
            placeholder="Magkano ang total sales?"
            className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500 font-mono"
          />
        </div>
      </div>

      {/* Cash Out / Expenses Section with Reason */}
      <div className="bg-gray-900/60 p-4 rounded-xl border border-gray-700/60 space-y-3">
        <h3 className="text-sm font-bold text-yellow-400">Pampalabas ng Pera / Expenses sa Kaha</h3>
        
        <form onSubmit={handleAddCashOut} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={cashOutReason}
            onChange={(e) => setCashOutReason(e.target.value)}
            placeholder="Dahilan (Hal. Pambili ng yelo / pampaload)"
            className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-green-500"
          />
          <input
            type="number"
            value={cashOutAmount}
            onChange={(e) => setCashOutAmount(e.target.value)}
            placeholder="Exact Amount (₱)"
            className="w-full sm:w-32 bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-green-500 font-mono"
          />
          <button
            type="submit"
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold px-4 py-1.5 rounded text-xs transition"
          >
            I-add Expense
          </button>
        </form>

        {cashOutList.length > 0 && (
          <div className="space-y-1.5 pt-2 max-h-36 overflow-y-auto">
            {cashOutList.map((item) => (
              <div key={item.id} className="flex justify-between items-center bg-gray-800 px-3 py-1.5 rounded border border-gray-700 text-xs">
                <div>
                  <span className="text-gray-300 font-medium">{item.reason}</span>
                  <span className="text-gray-500 ml-2">({item.timestamp})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-red-400 font-mono font-bold">-₱{item.amount.toFixed(2)}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCashOut(item.id)}
                    className="text-red-500 hover:text-red-300 font-bold"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Denominations */}
      <div>
        <h3 className="text-sm font-bold text-gray-300 mb-2">Bilang ng Bawat Pera sa Kaha (Denominations)</h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-9 gap-2">
          {[1000, 500, 200, 100, 50, 20, 10, 5, 1].map((denom) => (
            <div key={denom} className="bg-gray-900 border border-gray-700 p-2 rounded text-center">
              <span className="text-xs text-green-400 font-bold block mb-1">₱{denom}</span>
              <input
                type="number"
                min="0"
                value={counts[denom]}
                onChange={(e) => handleCountChange(denom, e.target.value)}
                placeholder="0"
                className="w-full bg-gray-800 border border-gray-700 rounded text-center py-1 text-xs text-white focus:outline-none focus:border-green-500 font-mono"
              />
              <span className="text-[10px] text-gray-500 block mt-1 font-mono">
                = ₱{(denom * (parseFloat(counts[denom]) || 0)).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Box */}
      <div className="bg-gray-900 p-4 rounded-xl border border-gray-700 space-y-2 text-sm font-mono">
        <div className="flex justify-between text-gray-400">
          <span>Total Counted Cash sa Kaha:</span>
          <span className="text-white font-bold">₱{totalCountedCash.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-gray-400">
          <span>Expected Cash sa Drawer (Fund + Sales - Expenses):</span>
          <span className="text-white font-bold">₱{expectedCashInDrawer.toFixed(2)}</span>
        </div>
        <div className="border-t border-gray-700 pt-2 flex justify-between text-base font-bold">
          <span>Variance (Short / Over):</span>
          <span className={variance < 0 ? "text-red-400" : variance > 0 ? "text-green-400" : "text-gray-300"}>
            {variance < 0 ? `-₱${Math.abs(variance).toFixed(2)} (Short)` : variance > 0 ? `+₱${variance.toFixed(2)} (Over)` : `₱0.00 (Exact)`}
          </span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="bg-gray-700 hover:bg-gray-600 text-white font-bold px-4 py-2 rounded text-xs transition"
        >
          I-reset ang Bilang
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded text-xs transition shadow-lg"
        >
          I-print ang Cash Count Report
        </button>
      </div>
    </div>
  );
}