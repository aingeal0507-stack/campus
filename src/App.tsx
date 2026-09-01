import React, { useState, useEffect } from "react";
import { AddProductModal } from "./AddProduct";
import { PettyCashManager } from "./PettyCashManager";
import type { Product } from "./AddProduct";

interface CartItem extends Product {
  quantity: number;
  selectedVariant?: string;
}

interface OrderData {
  orderNumber: number;
  cashier: string;
  timestamp: string;
  items: CartItem[];
  subtotal: number;
  vatAmount: number;
  discountType: "none" | "pwd" | "senior";
  discountAmount: number;
  total: number;
  ticketName: string;
  customerName: string;
  idNumber: string;
  amountPaid: number;
  change: number;
  status?: "Completed" | "Voided" | "Edited";
}

interface CashierAccount {
  username: string;
  name: string;
  pin: string;
}

// ---- LOCAL STORAGE HELPERS (temporary replacement for Supabase) ----
const ORDERS_STORAGE_KEY = "campusplus_orders";
const PRODUCTS_STORAGE_KEY = "campusplus_products";

// ---- DEFAULT PRODUCTS (galing sa Campus+ Cafe Menu) ----
// Ginamit ang Date.now()-based unique ids sa pamamagitan ng fixed offsets
// para hindi mag-clash sa mga bagong products na idadagdag ng user later.
let _seedId = 1;
const nextSeedId = () => _seedId++;

const DEFAULT_PRODUCTS: Product[] = [
  // ---------------- RICE & SALAD (Food) ----------------
  { id: nextSeedId(), name: "Chicken & Fries", price: 109, category: "Food", variants: ["Sisig", "Cheese", "Teriyaki"] },
  { id: nextSeedId(), name: "Chicken Java Rice", price: 99, category: "Food", variants: ["Sisig", "Cheese", "Teriyaki"] },
  { id: nextSeedId(), name: "Filipino Style Spaghetti", price: 129, category: "Food" },
  { id: nextSeedId(), name: "Carbonara", price: 159, category: "Food" },
  { id: nextSeedId(), name: "Pesto", price: 149, category: "Food" },
  { id: nextSeedId(), name: "Salad", price: 129, category: "Food", variants: ["Greek", "Honey Mustard", "Roasted Sesame"] },

  // ---------------- SANDWICH (Food) ----------------
  { id: nextSeedId(), name: "Katsu Sando", price: 89, category: "Food" },
  { id: nextSeedId(), name: "Chicken Katsu Sando", price: 79, category: "Food" },
  { id: nextSeedId(), name: "Tamago Sando", price: 69, category: "Food" },
  { id: nextSeedId(), name: "Ham Sandwich", price: 69, category: "Food" },
  { id: nextSeedId(), name: "Ham & Cheese Sandwich", price: 79, category: "Food" },
  { id: nextSeedId(), name: "Clubhouse Sandwich", price: 89, category: "Food" },
  { id: nextSeedId(), name: "Tuna Sandwich", price: 79, category: "Food" },

  // ---------------- CAKES & RICECAKES (Dessert) ----------------
  { id: nextSeedId(), name: "Chocolate Cake", price: 149, category: "Dessert" },
  { id: nextSeedId(), name: "Biscoff Cheesecake", price: 179, category: "Dessert" },
  { id: nextSeedId(), name: "Blueberry Cheesecake", price: 169, category: "Dessert" },
  { id: nextSeedId(), name: "Carrot Cake", price: 149, category: "Dessert" },
  { id: nextSeedId(), name: "Tuna Onigiri", price: 99, category: "Dessert", variants: ["Original", "Spicy"] },
  { id: nextSeedId(), name: "Kani Onigiri", price: 99, category: "Dessert", variants: ["Original", "Spicy"] },

  // ---------------- COFFEE (Drinks) ----------------
  // Same price ang Iced/Hot ng Americano kaya isang entry lang.
  { id: nextSeedId(), name: "Americano", price: 79, category: "Drinks" },
  { id: nextSeedId(), name: "Spanish Latte (Iced)", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Spanish Latte (Hot)", price: 89, category: "Drinks" },
  { id: nextSeedId(), name: "Cappucino (Iced)", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Cappucino (Hot)", price: 89, category: "Drinks" },
  { id: nextSeedId(), name: "Hazelnut (Iced)", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Hazelnut (Hot)", price: 89, category: "Drinks" },
  { id: nextSeedId(), name: "Mocha (Iced)", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Mocha (Hot)", price: 89, category: "Drinks" },
  { id: nextSeedId(), name: "White Macadamia (Iced)", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "White Macadamia (Hot)", price: 89, category: "Drinks" },
  { id: nextSeedId(), name: "French Vanilla (Iced)", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "French Vanilla (Hot)", price: 89, category: "Drinks" },

  // ---------------- MATCHA (Drinks) ----------------
  { id: nextSeedId(), name: "Ube Matcha", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Matcha Latte", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Sea Salt Matcha", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Cocoa Matcha", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "White Choco Matcha", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Oreo Matcha", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Strawberry Matcha", price: 99, category: "Drinks" },
  { id: nextSeedId(), name: "Caramel Matcha", price: 99, category: "Drinks" },

  // ---------------- SODA (Drinks) ----------------
  { id: nextSeedId(), name: "Passion Fruit Soda", price: 79, category: "Drinks" },
  { id: nextSeedId(), name: "Green Apple Soda", price: 79, category: "Drinks" },
  { id: nextSeedId(), name: "Blueberry Soda", price: 79, category: "Drinks" },
  { id: nextSeedId(), name: "Strawberry Soda", price: 79, category: "Drinks" },
  { id: nextSeedId(), name: "Lychee Soda", price: 79, category: "Drinks" },
];

function loadOrdersFromLocalStorage(): OrderData[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as OrderData[];
  } catch (err) {
    console.error("Error reading orders from localStorage:", err);
    return [];
  }
}

function saveOrdersToLocalStorage(orders: OrderData[]) {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (err) {
    console.error("Error saving orders to localStorage:", err);
  }
}

function loadProductsFromLocalStorage(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Product[];
    return parsed;
  } catch (err) {
    console.error("Error reading products from localStorage:", err);
    return [];
  }
}

function saveProductsToLocalStorage(products: Product[]) {
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch (err) {
    console.error("Error saving products to localStorage:", err);
  }
}

// Formats the full order history into a clean, readable plain-text summary
function generateOrderSummaryText(orders: OrderData[]): string {
  const lines: string[] = [];
  const divider = "======================================";
  const subDivider = "--------------------------------------";

  lines.push(divider);
  lines.push("        CAMPUS+ CAFE - ORDER SUMMARY");
  lines.push(divider);
  lines.push(`Generated: ${new Date().toLocaleString()}`);
  lines.push(`Total Orders: ${orders.length}`);
  lines.push(divider);
  lines.push("");

  orders.forEach((ord) => {
    lines.push(`Order #: ${ord.orderNumber}`);
    lines.push(`Name/Ticket: ${ord.ticketName}`);
    lines.push(`Cashier: ${ord.cashier}`);
    lines.push(`Date/Time: ${ord.timestamp}`);
    lines.push(`Status: ${ord.status || "Completed"}`);
    lines.push(subDivider);
    lines.push("Items:");
    ord.items.forEach((item) => {
      const variantText = item.selectedVariant ? ` (${item.selectedVariant})` : "";
      lines.push(`  ${item.quantity}x ${item.name}${variantText} - Php ${(item.price * item.quantity).toFixed(2)}`);
    });
    lines.push(subDivider);
    lines.push(`Subtotal: Php ${ord.subtotal.toFixed(2)}`);
    if (ord.discountAmount > 0) {
      const discLabel =
        ord.discountType === "pwd" ? "PWD Discount" : ord.discountType === "senior" ? "Senior Discount" : "Discount";
      lines.push(`${discLabel}: -Php ${ord.discountAmount.toFixed(2)}`);
      if (ord.customerName) lines.push(`Discount Customer Name: ${ord.customerName}`);
      if (ord.idNumber) lines.push(`Discount ID Number: ${ord.idNumber}`);
    } else {
      lines.push("Discount: None");
    }
    lines.push(`TOTAL: Php ${ord.total.toFixed(2)}`);
    lines.push(`Amount Paid: Php ${ord.amountPaid.toFixed(2)}`);
    lines.push(`Change: Php ${ord.change.toFixed(2)}`);
    lines.push(divider);
    lines.push("");
  });

  const grandTotal = orders.filter((o) => o.status !== "Voided").reduce((sum, o) => sum + o.total, 0);
  const voidedCount = orders.filter((o) => o.status === "Voided").length;

  lines.push(`GRAND TOTAL SALES (excl. Voided): Php ${grandTotal.toFixed(2)}`);
  lines.push(`Voided Orders: ${voidedCount}`);
  lines.push(divider);

  return lines.join("\n");
}
// ----------------------------------------------------------------------

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [pinInput, setPinInput] = useState("");

  const [currentUserRole, setCurrentUserRole] = useState<"accounting" | "cashier">("cashier");
  const [currentLoggedInName, setCurrentLoggedInName] = useState("");

  const [activeTab, setActiveTab] = useState<"pos" | "history" | "petty-cash">("pos");

  const [cashierAccounts, setCashierAccounts] = useState<CashierAccount[]>([
    { username: "maria", name: "Maria", pin: "1234" },
    { username: "juan", name: "Juan", pin: "5678" }
  ]);

  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ticketName, setTicketName] = useState("");
  const [discountType, setDiscountType] = useState<"none" | "pwd" | "senior">("none");
  const [customerName, setCustomerName] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [amountPaid, setAmountPaid] = useState("");

  const [orderNumber, setOrderNumber] = useState(101);
  const [lastOrder, setLastOrder] = useState<OrderData | null>(null);
  const [orderHistory, setOrderHistory] = useState<OrderData[]>([]);

  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [selectedProductForVariant, setSelectedProductForVariant] = useState<Product | null>(null);
  const [chosenVariant, setChosenVariant] = useState<string>("");

  const [startingFund, setStartingFund] = useState<number>(1000);

  // Load orders from localStorage (offline mode - replaces Supabase fetch)
  const fetchOrders = () => {
    const stored = loadOrdersFromLocalStorage();
    // newest first, mirrors previous `.order('id', { ascending: false })` behavior
    const sorted = [...stored].sort((a, b) => b.orderNumber - a.orderNumber);
    setOrderHistory(sorted);
    if (sorted.length > 0) {
      const maxOrderNum = Math.max(...sorted.map((o) => o.orderNumber));
      setOrderNumber(maxOrderNum + 1);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Seed default menu products on first run (walang laman pang localStorage).
    const storedProducts = loadProductsFromLocalStorage();
    if (storedProducts.length === 0) {
      setProducts(DEFAULT_PRODUCTS);
    } else {
      setProducts(storedProducts);
    }
  }, []);

  // Persist products to localStorage every time the list changes (add/edit/delete)
  useEffect(() => {
    if (products.length > 0) {
      saveProductsToLocalStorage(products);
    }
  }, [products]);

  // Download the full order history as a clean, readable .txt file
  const handleDownloadSummary = () => {
    if (orderHistory.length === 0) {
      alert("Wala pang orders na pwedeng i-download.");
      return;
    }
    const text = generateOrderSummaryText(orderHistory);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `campusplus_order_summary_${dateStr}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (usernameInput.toLowerCase() === "accounting" && pinInput === "admin123") {
      setCurrentUserRole("accounting");
      setCurrentLoggedInName("Head Accountant");
      setIsLoggedIn(true);
      setActiveTab("petty-cash");
      fetchOrders();
      return;
    }

    const foundCashier = cashierAccounts.find(
      (acc) => acc.username.toLowerCase() === usernameInput.toLowerCase() && acc.pin === pinInput
    );

    if (foundCashier) {
      setCurrentUserRole("cashier");
      setCurrentLoggedInName(foundCashier.name);
      setIsLoggedIn(true);
      setActiveTab("pos");
      fetchOrders();
      return;
    }

    alert("Invalid Username or PIN Code. Please check your credentials.");
  };

  const handleProductClick = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      setSelectedProductForVariant(product);
      setChosenVariant(product.variants[0]);
    } else {
      addCartItem(product, undefined);
    }
  };

  const addCartItem = (product: Product, variant?: string) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.id === product.id && item.selectedVariant === variant
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      return [...prev, { ...product, quantity: 1, selectedVariant: variant }];
    });
    setSelectedProductForVariant(null);
  };

  const updateQuantity = (id: number, variant: string | undefined, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id && item.selectedVariant === variant) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const grossSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discountAmount = 0;
  let discountableTotal = 0;

  if (discountType === "pwd" || discountType === "senior") {
    const drinksInCart = cart.filter((item) => item.category === "Drinks");
    const foodsInCart = cart.filter((item) => item.category === "Food");

    if (drinksInCart.length > 0) discountableTotal += Math.max(...drinksInCart.map((d) => d.price));
    if (foodsInCart.length > 0) discountableTotal += Math.max(...foodsInCart.map((f) => f.price));

    if (discountableTotal > 0) discountAmount = discountableTotal * 0.20;
  }

  const totalDue = grossSubtotal - discountAmount;
  const numericAmountPaid = parseFloat(amountPaid) || 0;
  const change = numericAmountPaid - totalDue;

  // Real-time sales calculation from local order history
  const automaticTotalSales = orderHistory
    .filter((ord) => ord.status !== "Voided")
    .reduce((sum, ord) => sum + ord.total, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (!ticketName.trim()) {
      alert("Please enter a name for the order / ticket.");
      return;
    }
    if ((discountType === "pwd" || discountType === "senior") && (!customerName.trim() || !idNumber.trim())) {
      alert("For PWD/Senior Discount, Customer Name and ID Number are required.");
      return;
    }
    if (numericAmountPaid < totalDue) {
      alert("Insufficient payment provided.");
      return;
    }

    const newOrder: OrderData = {
      orderNumber,
      cashier: currentLoggedInName,
      timestamp: new Date().toLocaleString(),
      items: [...cart],
      subtotal: grossSubtotal,
      vatAmount: 0,
      discountType,
      discountAmount,
      total: totalDue,
      ticketName,
      customerName,
      idNumber,
      amountPaid: numericAmountPaid,
      change: change > 0 ? change : 0,
      status: "Completed",
    };

    // Save to localStorage (offline mode - replaces Supabase insert)
    const updatedOrders = [newOrder, ...orderHistory];
    saveOrdersToLocalStorage(updatedOrders);

    setLastOrder(newOrder);
    fetchOrders(); // Refresh order history from localStorage

    setTimeout(() => {
      window.print();
      setCart([]);
      setTicketName("");
      setDiscountType("none");
      setCustomerName("");
      setIdNumber("");
      setAmountPaid("");
      setOrderNumber((prev) => prev + 1);
    }, 300);
  };

  const handleReprint = (order: OrderData) => {
    setLastOrder(order);
    setTimeout(() => window.print(), 300);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-700 space-y-4">
          <h1 className="text-2xl font-bold text-white text-center">Campus+ POS Login</h1>
          <p className="text-xs text-gray-400 text-center">Mag-log in gamit ang Cashier account o Accounting account.</p>
          <p className="text-[10px] text-yellow-400 text-center">⚠ Running in OFFLINE / LOCAL mode (data saved on this device only)</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Username</label>
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="e.g. maria o accounting"
                className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-green-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">PIN / Password</label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="****"
                className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-green-500"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition shadow"
            >
              Log In
            </button>
          </form>
          <div className="text-[11px] text-gray-500 border-t border-gray-700 pt-3 text-center">
            Default Accounting: username: <code className="text-gray-300">accounting</code> / pin: <code className="text-gray-300">admin123</code><br/>
            Default Cashier: username: <code className="text-gray-300">maria</code> / pin: <code className="text-gray-300">1234</code>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <style>{`
        .print-container { display: none; }
        @media print {
          body * { visibility: hidden; }
          .print-container, .print-container * { visibility: visible; }
          .print-container { display: block; position: absolute; left: 0; top: 0; width: 58mm; background: white; color: black; }
          .receipt-section {
            padding-top: 15mm;
            padding-bottom: 70mm;
            margin-bottom: 15mm;
            page-break-after: always;
          }
          .receipt-section:first-child { padding-top: 0; }
          .cut-line {
            text-align: center;
            font-size: 9px;
            letter-spacing: 2px;
            margin-top: 6mm;
            padding-top: 4mm;
            border-top: 1px dashed black;
          }
        }
      `}</style>

      {/* 3 COPIES OF RECEIPT */}
      <div className="print-container text-xs font-mono">
        {lastOrder && (
          <>
            {/* 1. CUSTOMER COPY */}
            <div className="receipt-section p-2 space-y-1">
              <div className="text-center font-bold">
                <p className="text-sm">CAMPUS+ CAFE</p>
                <p className="text-[10px] font-normal">*** NON-VAT CUSTOMER COPY ***</p>
              </div>
              <div className="border-b border-dashed border-black pb-1 my-1">
                <p>Order #: {lastOrder.orderNumber}</p>
                <p>Ticket: {lastOrder.ticketName}</p>
                <p>Cashier: {lastOrder.cashier}</p>
                <p>Date: {lastOrder.timestamp}</p>
              </div>
              <div className="space-y-1 border-b border-dashed border-black pb-1">
                {lastOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {item.quantity}x {item.name}
                      {item.selectedVariant && ` (${item.selectedVariant})`}
                    </span>
                    <span>₱{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-0.5 pt-1 border-b border-dashed border-black pb-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₱{lastOrder.subtotal.toFixed(2)}</span>
                </div>
                {lastOrder.discountAmount > 0 && (
                  <div className="flex justify-between">
                    <span>Discount:</span>
                    <span>-₱{lastOrder.discountAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>
              <div className="space-y-0.5 pt-1">
                <div className="flex justify-between font-bold text-sm pt-1 border-t border-black">
                  <span>TOTAL DUE:</span>
                  <span>₱{lastOrder.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cash:</span>
                  <span>₱{lastOrder.amountPaid.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Change:</span>
                  <span>₱{lastOrder.change.toFixed(2)}</span>
                </div>
              </div>
              <p className="cut-line">✂ - - - - - - - CUT HERE - - - - - - - ✂</p>
            </div>

            {/* 2. KITCHEN COPY */}
            <div className="receipt-section p-2 space-y-1">
              <div className="text-center font-bold">
                <p className="text-sm">CAMPUS+ CAFE</p>
                <p className="text-xs font-bold underline">*** KITCHEN / BAR COPY ***</p>
              </div>
              <div className="border-b border-dashed border-black pb-1 my-1">
                <p className="font-bold text-sm">Order #: {lastOrder.orderNumber}</p>
                <p className="font-bold">Ticket: {lastOrder.ticketName}</p>
                <p className="text-[10px]">Time: {lastOrder.timestamp}</p>
              </div>
              <div className="space-y-1.5 pt-1">
                {lastOrder.items.map((item, idx) => (
                  <div key={idx} className="text-sm font-bold border-b border-gray-300 pb-1">
                    <span>{item.quantity}x {item.name}</span>
                    {item.selectedVariant && <p className="text-xs font-normal text-gray-700">↳ {item.selectedVariant}</p>}
                  </div>
                ))}
              </div>
              <p className="cut-line">✂ - - - - - - - CUT HERE - - - - - - - ✂</p>
            </div>

            {/* 3. FOR SERVING COPY */}
            <div className="receipt-section p-2 space-y-1">
              <div className="text-center font-bold border-b border-black pb-2">
                <p className="text-sm">CAMPUS+ CAFE</p>
                <p className="text-xs font-bold">*** FOR SERVING / CLAIMING ***</p>

                <div className="my-2 p-1 border border-black">
                  <p className="text-[10px] uppercase">Order Number</p>
                  <p className="text-3xl font-black">#{lastOrder.orderNumber}</p>
                </div>

                <p className="text-xs font-medium text-gray-700 mt-1">
                  Name: <span className="font-bold underline">{lastOrder.ticketName}</span>
                </p>
              </div>

              <div className="space-y-1 pt-1">
                {lastOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <span>{item.quantity}x {item.name} {item.selectedVariant ? `(${item.selectedVariant})` : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Header Tabs */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold text-white">☕ Campus+ POS <span className="text-[10px] text-yellow-400 font-normal align-middle">(OFFLINE MODE)</span></h1>
          <nav className="flex gap-2">
            {currentUserRole === "cashier" && (
              <>
                <button
                  onClick={() => setActiveTab("pos")}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition ${activeTab === "pos" ? "bg-green-600 text-white" : "bg-gray-700 text-gray-300"}`}
                >
                  POS Terminal
                </button>
              </>
            )}
            <button
              onClick={() => setActiveTab("history")}
              className={`px-3 py-1.5 rounded text-sm font-medium transition ${activeTab === "history" ? "bg-green-600 text-white" : "bg-gray-700 text-gray-300"}`}
            >
              Order History ({orderHistory.length})
            </button>
            <button
              onClick={() => setActiveTab("petty-cash")}
              className={`px-3 py-1.5 rounded text-sm font-medium transition ${activeTab === "petty-cash" ? "bg-green-600 text-white" : "bg-gray-700 text-gray-300"}`}
            >
              {currentUserRole === "accounting" ? "Accounting & Petty Cash Control" : "Petty Cash Remittance"}
            </button>
          </nav>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span>
            {currentUserRole === "accounting" ? "Role:" : "Cashier:"}{" "}
            <strong className={currentUserRole === "accounting" ? "text-blue-400" : "text-green-400"}>
              {currentLoggedInName} ({currentUserRole.toUpperCase()})
            </strong>
          </span>
          <button onClick={() => { setIsLoggedIn(false); setPinInput(""); }} className="bg-red-600/80 hover:bg-red-600 text-white px-3 py-1.5 rounded text-xs font-bold">
            Log Out
          </button>
        </div>
      </header>

      {/* Main Container Views */}
      {currentUserRole === "cashier" && activeTab === "pos" ? (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-300">Products</h2>
              <button
                onClick={() => setIsAddProductOpen(true)}
                className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded transition shadow"
              >
                + Add Product
              </button>
            </div>

            {products.length === 0 ? (
              <div className="bg-gray-800/50 border border-dashed border-gray-700 rounded-xl p-12 text-center text-gray-400">
                <p className="mb-2">No products added yet.</p>
                <button
                  onClick={() => setIsAddProductOpen(true)}
                  className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-2 rounded transition"
                >
                  + Add First Product
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {products.map((prod) => (
                  <button
                    key={prod.id}
                    onClick={() => handleProductClick(prod)}
                    className="bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-green-500/50 p-4 rounded-xl flex flex-col justify-between text-left transition shadow-sm group"
                  >
                    <div>
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">{prod.category}</span>
                      <h3 className="font-medium text-white mt-2">{prod.name}</h3>
                    </div>
                    <p className="text-green-400 font-bold mt-4">Php {prod.price.toFixed(2)}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cart Section */}
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-3">
                <h2 className="font-bold text-lg text-white">Current Order</h2>
                <span className="bg-green-900/50 text-green-400 border border-green-600 text-xs px-2 py-1 rounded font-semibold">
                  Order #{orderNumber}
                </span>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-400 mb-1">Ticket Name / Reference *</label>
                <input
                  type="text"
                  value={ticketName}
                  onChange={(e) => setTicketName(e.target.value)}
                  placeholder="e.g. Table 4"
                  className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-green-500"
                />
              </div>

              <div className="space-y-3 max-h-48 overflow-y-auto pr-1 mb-4">
                {cart.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-8 italic">Cart is empty.</p>
                ) : (
                  cart.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-gray-900/50 p-2.5 rounded border border-gray-700/50 text-sm">
                      <div className="flex-1 pr-2">
                        <p className="font-medium text-white">{item.name}</p>
                        {item.selectedVariant && <span className="text-[10px] bg-yellow-900/40 text-yellow-300 px-1 py-0.5 rounded">{item.selectedVariant}</span>}
                        <p className="text-xs text-gray-400">Php {item.price.toFixed(2)} x {item.quantity}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => updateQuantity(item.id, item.selectedVariant, -1)} className="w-6 h-6 bg-gray-700 rounded flex items-center justify-center text-xs font-bold">-</button>
                        <span className="w-5 text-center text-xs">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.selectedVariant, 1)} className="w-6 h-6 bg-gray-700 rounded flex items-center justify-center text-xs font-bold">+</button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3 pt-3 border-t border-gray-700">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Customer Classification</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                    className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-1.5 text-sm text-white"
                  >
                    <option value="none">Regular (No Discount)</option>
                    <option value="pwd">PWD Discount</option>
                    <option value="senior">Senior Discount</option>
                  </select>
                </div>

                {(discountType === "pwd" || discountType === "senior") && (
                  <div className="space-y-2 bg-gray-900/70 p-3 rounded border border-yellow-600/30">
                    <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer Name" className="w-full bg-gray-800 border border-gray-700 rounded px-2.5 py-1 text-xs text-white" />
                    <input type="text" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="ID Number" className="w-full bg-gray-800 border border-gray-700 rounded px-2.5 py-1 text-xs text-white" />
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-700 space-y-2 mt-4">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Subtotal:</span>
                <span>Php {grossSubtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-yellow-400">
                  <span>Discount (20%):</span>
                  <span>-Php {discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-white pt-1 border-t border-gray-700/50">
                <span>Total Due:</span>
                <span className="text-green-400">Php {totalDue.toFixed(2)}</span>
              </div>
              <div className="pt-2">
                <label className="block text-xs font-medium text-gray-300 mb-1">Cash Tendered:</label>
                <input type="number" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} placeholder="0.00" className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-1.5 text-sm text-white font-mono font-bold text-green-400" />
              </div>
              <button
                onClick={handleCheckout}
                disabled={cart.length === 0 || numericAmountPaid < totalDue}
                className="w-full mt-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold py-2.5 rounded-xl transition text-sm shadow-lg"
              >
                Process Checkout & Print
              </button>
            </div>
          </div>
        </div>
      ) : activeTab === "history" ? (
        <div className="flex-1 p-6 max-w-5xl mx-auto w-full">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Order History (Local / Offline)</h2>
            <button
              onClick={handleDownloadSummary}
              disabled={orderHistory.length === 0}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-xs font-bold px-4 py-2 rounded transition shadow"
            >
              ⬇ Download Order Summary (.txt)
            </button>
          </div>
          {orderHistory.length === 0 ? (
            <p className="text-gray-400 text-sm italic">Wala pang naitalang benta sa local storage.</p>
          ) : (
            orderHistory.map((ord) => (
              <div key={ord.orderNumber} className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex justify-between items-center mb-3">
                <div>
                  <p className="font-bold text-green-400">Order #{ord.orderNumber} ({ord.ticketName}) - Cashier: {ord.cashier}</p>
                  <p className="text-xs text-gray-400">Total: ₱{ord.total.toFixed(2)} | Time: {ord.timestamp}</p>
                </div>
                {currentUserRole === "cashier" && (
                  <button onClick={() => handleReprint(ord)} className="bg-blue-600 text-white text-xs px-3 py-2 rounded">Reprint</button>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="flex-1 p-6 flex flex-col gap-4">
          <PettyCashManager
            userRole={currentUserRole}
            startingFund={startingFund}
            setStartingFund={setStartingFund}
            automaticTotalSales={automaticTotalSales}
            cashierAccounts={cashierAccounts}
            setCashierAccounts={setCashierAccounts}
          />
        </div>
      )}

      {/* Variant Modal */}
      {selectedProductForVariant && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-sm shadow-2xl text-gray-100 space-y-4">
            <h3 className="text-lg font-bold text-white">Select Variant</h3>
            <p className="text-sm text-gray-300 font-medium">{selectedProductForVariant.name}</p>
            <div className="space-y-2">
              <div className="flex flex-col gap-2">
                {selectedProductForVariant.variants?.map((variant) => (
                  <button key={variant} type="button" onClick={() => setChosenVariant(variant)} className={`py-2 px-3 rounded text-sm text-left border transition ${chosenVariant === variant ? 'bg-green-600 border-green-500 text-white font-bold' : 'bg-gray-900 border-gray-700 text-gray-300'}`}>
                    {variant}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setSelectedProductForVariant(null)} className="flex-1 bg-gray-700 text-white py-2 rounded text-xs font-bold">Cancel</button>
              <button type="button" onClick={() => addCartItem(selectedProductForVariant, chosenVariant)} className="flex-1 bg-green-600 text-white py-2 rounded text-xs font-bold">Add to Cart</button>
            </div>
          </div>
        </div>
      )}

      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onAddProduct={(newProd) => setProducts((prev) => [newProd, ...prev])}
      />
    </div>
  );
}