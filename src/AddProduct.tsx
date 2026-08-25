import React, { useState } from "react";

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  variants?: string[]; // Hal. ["Spicy", "Original"] o kaya mga sauce
}

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (newProduct: Product) => void;
}

export function AddProductModal({ isOpen, onClose, onAddProduct }: AddProductModalProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Drinks");
  
  // Para sa pagdagdag ng variants (Spicy, Sauce, atbp.)
  const [variantInput, setVariantInput] = useState("");
  const [variantsList, setVariantsList] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleAddVariant = () => {
    if (variantInput.trim() && !variantsList.includes(variantInput.trim())) {
      setVariantsList([...variantsList, variantInput.trim()]);
      setVariantInput("");
    }
  };

  const handleRemoveVariant = (variantToRemove: string) => {
    setVariantsList(variantsList.filter((v) => v !== variantToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) {
      alert("Pakipunan ang pangalan at presyo ng produkto.");
      return;
    }

    const newProd: Product = {
      id: Date.now(),
      name: name.trim(),
      price: parseFloat(price) || 0,
      category,
      variants: variantsList.length > 0 ? variantsList : undefined,
    };

    onAddProduct(newProd);
    setName("");
    setPrice("");
    setCategory("Drinks");
    setVariantsList([]);
    setVariantInput("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-md shadow-2xl text-gray-100">
        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-3">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            ➕ Magdagdag ng Bagong Produkto
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-lg font-bold"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Pangalan ng Produkto</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Hal. Fried Chicken o Burger"
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Kategorya</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
            >
              <option value="Drinks">Drinks</option>
              <option value="Food">Food</option>
              <option value="Dessert">Dessert</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Presyo (₱)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500 font-mono"
              required
            />
          </div>

          {/* Bagong Section para sa Variants / Flavors / Sauces */}
          <div className="bg-gray-900/50 p-3 rounded border border-gray-700 space-y-2">
            <label className="block text-xs font-medium text-yellow-400">
              Variants / Flavors / Sauce (Opsyonal)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={variantInput}
                onChange={(e) => setVariantInput(e.target.value)}
                placeholder="Hal. Spicy, Regular, Garlic Mayo"
                className="flex-1 bg-gray-900 border border-gray-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-green-500"
              />
              <button
                type="button"
                onClick={handleAddVariant}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded font-bold transition"
              >
                Add
              </button>
            </div>

            {variantsList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {variantsList.map((variant) => (
                  <span
                    key={variant}
                    className="bg-gray-800 border border-gray-600 text-yellow-300 text-xs px-2 py-0.5 rounded-full flex items-center gap-1"
                  >
                    {variant}
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(variant)}
                      className="text-red-400 hover:text-red-300 font-bold ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded text-sm transition"
            >
              Kanselahin
            </button>
            <button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded text-sm transition shadow-lg"
            >
              I-save ang Produkto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}