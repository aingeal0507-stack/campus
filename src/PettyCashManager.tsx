import React, { useState } from "react";

interface CashierAccount {
  username: string;
  name: string;
  pin: string;
}

interface PettyCashManagerProps {
  userRole: "accounting" | "cashier";
  startingFund: number;
  setStartingFund: (val: number) => void;
  automaticTotalSales: number;
  cashierAccounts: CashierAccount[];
  setCashierAccounts: React.Dispatch<React.SetStateAction<CashierAccount[]>>;
}

export function PettyCashManager({
  userRole,
  startingFund,
  setStartingFund,
  automaticTotalSales,
  cashierAccounts,
  setCashierAccounts,
}: PettyCashManagerProps) {
  const [tempFund, setTempFund] = useState(startingFund.toString());
  const [isEditingFund, setIsEditingFund] = useState(false);

  // Accounting Staff Management States
  const [newUsername, setNewUsername] = useState("");
  const [newName, setNewName] = useState("");
  const [newPin, setNewPin] = useState("");

  // Cashier Remittance Denomination State
  const [remitDenominations, setRemitDenominations] = useState<{ [key: number]: number }>({
    1000: 0, 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0, 5: 0, 1: 0, 0.25: 0,
  });

  const [remittanceHistory, setRemittanceHistory] = useState<
    Array<{ timestamp: string; totalCounted: number; status: string; variance: number }>
  >([]);

  const handleRemitChange = (billOrCoin: number, qty: string) => {
    const val = parseInt(qty) || 0;
    setRemitDenominations((prev) => ({ ...prev, [billOrCoin]: val >= 0 ? val : 0 }));
  };

  const totalCountedCash = Object.entries(remitDenominations).reduce(
    (sum, [bill, count]) => sum + parseFloat(bill) * count,
    0
  );

  const expectedCashInDrawer = startingFund + automaticTotalSales;
  const variance = totalCountedCash - expectedCashInDrawer; 

  const handleSaveRemittance = () => {
    const status = variance === 0 ? "Tallied" : variance > 0 ? `Over (₱${variance.toFixed(2)})` : `Short (₱${Math.abs(variance).toFixed(2)})`;
    
    const newRecord = {
      timestamp: new Date().toLocaleString(),
      totalCounted: totalCountedCash,
      status,
      variance,
    };

    setRemittanceHistory((prev) => [newRecord, ...prev]);
    alert(`Remittance saved successfully! Status: ${status}`);
  };

  const handleUpdateFund = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(tempFund);
    if (!isNaN(val) && val >= 0) {
      setStartingFund(val);
      setIsEditingFund(false);
    }
  };

  const handleAddCashier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newName || !newPin) {
      alert("Please fill in all cashier details.");
      return;
    }
    setCashierAccounts((prev) => [
      ...prev,
      { username: newUsername, name: newName, pin: newPin },
    ]);
    setNewUsername("");
    setNewName("");
    setNewPin("");
    alert("New cashier staff account created successfully!");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">
      {/* Starting Fund Section */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4 shadow-lg">
        <div className="flex justify-between items-center border-b border-gray-700 pb-3">
          <div>
            <h2 className="text-xl font-bold text-white">Petty Cash & Fund Management</h2>
            <p className="text-xs text-gray-400">
              {userRole === "accounting" ? "Accounting Control Panel" : "View-only for Cashier"}
            </p>
          </div>
          {userRole === "accounting" && !isEditingFund && (
            <button
              onClick={() => setIsEditingFund(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded transition"
            >
              Edit Starting Fund
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gray-900 p-4 rounded border border-gray-700">
            <span className="block text-xs text-gray-400 mb-1">Starting Petty Cash Fund</span>
            {isEditingFund ? (
              <form onSubmit={handleUpdateFund} className="flex gap-2">
                <input
                  type="number"
                  value={tempFund}
                  onChange={(e) => setTempFund(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 p-1.5 text-white rounded text-sm font-bold"
                />
                <button type="submit" className="bg-green-600 text-white px-3 py-1 text-xs rounded font-bold">
                  Save
                </button>
              </form>
            ) : (
              <p className="text-2xl font-mono font-bold text-green-400">₱{startingFund.toFixed(2)}</p>
            )}
          </div>

          <div className="bg-gray-900 p-4 rounded border border-gray-700">
            <span className="block text-xs text-gray-400 mb-1">System Sales (Current Shift)</span>
            <p className="text-2xl font-mono font-bold text-blue-400">₱{automaticTotalSales.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* ACCOUNTING EXCLUSIVE: Staff & Password Management Panel */}
      {userRole === "accounting" && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4 shadow-lg">
          <h3 className="text-lg font-bold text-white border-b border-gray-700 pb-3">
            Manage Cashier Accounts & Passwords
          </h3>
          <form onSubmit={handleAddCashier} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Username</label>
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="e.g. maria01"
                className="w-full bg-gray-900 border border-gray-700 rounded px-2.5 py-1.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Full Name</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Maria Santos"
                className="w-full bg-gray-900 border border-gray-700 rounded px-2.5 py-1.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">PIN Password</label>
              <input
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="****"
                className="w-full bg-gray-900 border border-gray-700 rounded px-2.5 py-1.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded text-sm transition"
            >
              + Add Cashier
            </button>
          </form>

          <div className="mt-4 pt-2">
            <span className="block text-xs font-semibold text-gray-400 mb-2">Existing Cashier Accounts:</span>
            <div className="space-y-2">
              {cashierAccounts.map((acc, idx) => (
                <div key={idx} className="bg-gray-900 p-2.5 rounded border border-gray-700 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-white">{acc.name}</span> <span className="text-gray-400">({acc.username})</span>
                  </div>
                  <div className="text-gray-400 font-mono">PIN: ••••</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cashier Remittance Section OR Accounting Audit Section */}
      {userRole === "cashier" ? (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4 shadow-lg">
          <div className="flex justify-between items-center border-b border-gray-700 pb-3">
            <h3 className="text-lg font-bold text-white">Cashier End-of-Shift Remittance Counter</h3>
            <div className="text-right">
              <span className="text-xs text-gray-400 mr-2">Total Counted Cash:</span>
              <span className="text-lg font-mono font-bold text-green-400">₱{totalCountedCash.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[1000, 500, 200, 100, 50, 20, 10, 5, 1, 0.25].map((bill) => (
              <div key={bill} className="bg-gray-900 p-3 rounded border border-gray-700">
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  {bill >= 1 ? `₱${bill} Bills/Coins` : `${bill * 100}¢ coins`}
                </label>
                <input
                  type="number"
                  min="0"
                  value={remitDenominations[bill] || ""}
                  onChange={(e) => handleRemitChange(bill, e.target.value)}
                  placeholder="0"
                  className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white text-center font-mono focus:border-green-500 focus:outline-none"
                />
                <p className="text-[10px] text-gray-400 text-right mt-1">
                  = ₱{(bill * (remitDenominations[bill] || 0)).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={handleSaveRemittance}
              className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-2.5 rounded-xl transition text-sm shadow-lg"
            >
              Submit Remittance for Accounting Review
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4 shadow-lg">
          <h3 className="text-lg font-bold text-white">Submitted Cashier Remittances (Audit)</h3>
          {remittanceHistory.length === 0 ? (
            <p className="text-sm text-gray-500 italic py-4 text-center">Wala pang naisumiteng remittance ang mga cashier ngayong araw.</p>
          ) : (
            <div className="space-y-3">
              {remittanceHistory.map((rem, idx) => (
                <div key={idx} className="bg-gray-900 p-4 rounded border border-gray-700 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-400">{rem.timestamp}</p>
                    <p className="text-sm font-bold text-white">Counted: ₱{rem.totalCounted.toFixed(2)}</p>
                  </div>
                  <div>
                    <span className={`px-3 py-1 rounded text-xs font-bold ${rem.status === "Tallied" ? "bg-green-900/50 text-green-400 border border-green-600" : "bg-red-900/50 text-red-400 border border-red-600"}`}>
                      {rem.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}