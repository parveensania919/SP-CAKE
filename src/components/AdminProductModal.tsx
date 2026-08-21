import React, { useState, useEffect, useRef } from 'react';
import { CakeProduct, CakeCategory } from '../types';
import { saveProduct, removeProduct } from '../firebase/db';
import { CATEGORIES } from '../data/seedProducts';
import {
  X,
  Save,
  Trash2,
  Upload,
  Plus,
  Minus,
  Sparkles,
  ShieldCheck,
  Check,
  Image as ImageIcon
} from 'lucide-react';

interface AdminProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: CakeProduct | null;
  onProductSaved?: () => void;
}

export const AdminProductModal: React.FC<AdminProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onProductSaved,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CakeCategory>('Birthday Cakes');
  const [price, setPrice] = useState<number>(850);
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sizes, setSizes] = useState<string[]>([
    '0.5 kg (Serves 4-6)',
    '1.0 kg (Serves 8-10)',
    '1.5 kg (Serves 12-15)',
    '2.0 kg (Serves 16-20)',
  ]);
  const [flavours, setFlavours] = useState<string[]>([
    'Belgian Chocolate Truffle',
    'Red Velvet Cream Cheese',
    'Vanilla Bean',
  ]);
  const [newSizeInput, setNewSizeInput] = useState('');
  const [newFlavourInput, setNewFlavourInput] = useState('');
  const [isEggless, setIsEggless] = useState(true);
  const [isPhotoCake, setIsPhotoCake] = useState(false);
  const [isCustomizable, setIsCustomizable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [inStock, setInStock] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setCategory(productToEdit.category);
      setPrice(productToEdit.price);
      setDescription(productToEdit.description);
      setIngredients(productToEdit.ingredients || '');
      setImageUrl(productToEdit.imageUrl);
      setSizes(productToEdit.sizes || ['0.5 kg (Serves 4-6)', '1.0 kg (Serves 8-10)']);
      setFlavours(productToEdit.flavours || ['Belgian Chocolate Truffle', 'Vanilla']);
      setIsEggless(productToEdit.isEggless ?? true);
      setIsPhotoCake(Boolean(productToEdit.isPhotoCake));
      setIsCustomizable(productToEdit.isCustomizable ?? true);
      setIsFeatured(Boolean(productToEdit.isFeatured));
      setIsPopular(Boolean(productToEdit.isPopular));
      setIsNewArrival(Boolean(productToEdit.isNewArrival));
      setInStock(productToEdit.inStock ?? true);
    } else {
      // Reset for new product
      setName('');
      setCategory('Birthday Cakes');
      setPrice(850);
      setDescription('');
      setIngredients('');
      setImageUrl('https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80');
      setSizes(['0.5 kg (Serves 4-6)', '1.0 kg (Serves 8-10)', '1.5 kg (Serves 12-15)', '2.0 kg (Serves 16-20)']);
      setFlavours(['Belgian Chocolate Truffle', 'Red Velvet Cream Cheese', 'Vanilla Bean Berry']);
      setIsEggless(true);
      setIsPhotoCake(false);
      setIsCustomizable(true);
      setIsFeatured(false);
      setIsPopular(false);
      setIsNewArrival(true);
      setInStock(true);
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSize = () => {
    if (newSizeInput.trim() && !sizes.includes(newSizeInput.trim())) {
      setSizes([...sizes, newSizeInput.trim()]);
      setNewSizeInput('');
    }
  };

  const handleRemoveSize = (sz: string) => {
    setSizes(sizes.filter((s) => s !== sz));
  };

  const handleAddFlavour = () => {
    if (newFlavourInput.trim() && !flavours.includes(newFlavourInput.trim())) {
      setFlavours([...flavours, newFlavourInput.trim()]);
      setNewFlavourInput('');
    }
  };

  const handleRemoveFlavour = (flv: string) => {
    setFlavours(flavours.filter((f) => f !== flv));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please provide a cake name.');
      return;
    }
    if (!price || price <= 0) {
      setErrorMsg('Please set a valid price.');
      return;
    }
    if (!imageUrl.trim()) {
      setErrorMsg('Please provide a product image URL or upload a photo.');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');

    try {
      await saveProduct({
        ...(productToEdit ? { id: productToEdit.id } : {}),
        name: name.trim(),
        category,
        price: Number(price),
        description: description.trim(),
        ingredients: ingredients.trim(),
        imageUrl: imageUrl.trim(),
        sizes: sizes.length > 0 ? sizes : ['0.5 kg (Serves 4-6)', '1.0 kg (Serves 8-10)'],
        flavours: flavours.length > 0 ? flavours : ['Belgian Chocolate Truffle'],
        isEggless,
        isPhotoCake,
        isCustomizable,
        isFeatured,
        isPopular,
        isNewArrival,
        inStock,
        shapes: productToEdit?.shapes || ['Round', 'Heart', 'Square'],
        rating: productToEdit?.rating || 4.9,
        reviewsCount: productToEdit?.reviewsCount || 1,
      });

      onProductSaved?.();
      onClose();
    } catch (err: any) {
      console.error('Error saving product:', err);
      setErrorMsg(err.message || 'Failed to save product in Firestore.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!productToEdit) return;
    if (!window.confirm(`Are you sure you want to delete "${productToEdit.name}" from the bakery catalog?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await removeProduct(productToEdit.id);
      onProductSaved?.();
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to delete product.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#231C19]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-[#FFFAF7] w-full max-w-3xl rounded-3xl shadow-2xl border border-[#F0E4DC] overflow-hidden relative max-h-[92vh] flex flex-col text-[#332A26]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#4A3E39] flex items-center justify-between bg-[#332A26] text-white shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#F0DDD2]" />
            <div>
              <h2 className="font-serif-display text-xl font-bold">
                {productToEdit ? 'Edit Cake Product' : 'Add New Cake to Catalogue'}
              </h2>
              <div className="text-[11px] text-[#F0DDD2]/80">
                Changes sync live to Firestore and update all customer screens instantly
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#F0DDD2] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-5 flex-1">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Product Name */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-[#61524B] uppercase">Cake Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Belgian Dark Truffle Gold Cake"
                className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs font-medium text-[#332A26] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B]"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#61524B] uppercase">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CakeCategory)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs font-medium text-[#332A26] focus:outline-none focus:border-[#9C5D4B]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#61524B] uppercase">Base Price (0.5 kg) in ₹ *</label>
              <input
                type="number"
                required
                min={100}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs font-medium text-[#332A26] focus:outline-none focus:border-[#9C5D4B]"
              />
            </div>

            {/* Image URL & File Upload */}
            <div className="sm:col-span-2 space-y-2">
              <label className="text-xs font-bold text-[#61524B] uppercase">Product Image *</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... or upload local photo"
                  className="flex-1 px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:border-[#9C5D4B]"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF1EB] hover:bg-[#F0E4DC] text-[#332A26] border border-[#F0E4DC] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#9C5D4B]" /> Upload
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileUpload}
                  className="hidden"
                />
              </div>

              {imageUrl && (
                <div className="w-24 h-24 rounded-xl overflow-hidden border border-[#F0E4DC] bg-[#FAF1EB]">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {/* Description */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-[#61524B] uppercase">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Delicious details about flavors, sponge, and finish..."
                className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:border-[#9C5D4B]"
              />
            </div>

            {/* Ingredients */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-[#61524B] uppercase">Ingredients</label>
              <input
                type="text"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="e.g. Belgian chocolate, pure dairy butter, vanilla bean..."
                className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:border-[#9C5D4B]"
              />
            </div>

            {/* Sizes Array Manager */}
            <div className="sm:col-span-2 space-y-2">
              <label className="text-xs font-bold text-[#61524B] uppercase">Available Sizes / Weights</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSizeInput}
                  onChange={(e) => setNewSizeInput(e.target.value)}
                  placeholder="e.g. 1.0 kg (Serves 8-10)"
                  className="flex-1 px-3 py-1.5 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26]"
                />
                <button
                  type="button"
                  onClick={handleAddSize}
                  className="px-3 py-1.5 rounded-xl bg-[#332A26] hover:bg-[#9C5D4B] text-white text-xs font-bold cursor-pointer"
                >
                  Add Size
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sizes.map((sz) => (
                  <span
                    key={sz}
                    className="bg-white text-[#332A26] text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 border border-[#F0E4DC]"
                  >
                    {sz}
                    <button
                      type="button"
                      onClick={() => handleRemoveSize(sz)}
                      className="text-[#8C7E77] hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Flavours Array Manager */}
            <div className="sm:col-span-2 space-y-2">
              <label className="text-xs font-bold text-[#61524B] uppercase">Available Flavours</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newFlavourInput}
                  onChange={(e) => setNewFlavourInput(e.target.value)}
                  placeholder="e.g. Lotus Biscoff Caramel"
                  className="flex-1 px-3 py-1.5 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26]"
                />
                <button
                  type="button"
                  onClick={handleAddFlavour}
                  className="px-3 py-1.5 rounded-xl bg-[#332A26] hover:bg-[#9C5D4B] text-white text-xs font-bold cursor-pointer"
                >
                  Add Flavour
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {flavours.map((flv) => (
                  <span
                    key={flv}
                    className="bg-[#FAF1EB] text-[#7B4232] text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 border border-[#F0E4DC]"
                  >
                    {flv}
                    <button
                      type="button"
                      onClick={() => handleRemoveFlavour(flv)}
                      className="text-[#9C5D4B] hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Toggles */}
            <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#61524B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isEggless}
                  onChange={(e) => setIsEggless(e.target.checked)}
                  className="rounded text-[#9C5D4B] accent-[#9C5D4B]"
                />
                <span>🌱 100% Eggless</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#61524B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPhotoCake}
                  onChange={(e) => setIsPhotoCake(e.target.checked)}
                  className="rounded text-[#9C5D4B] accent-[#9C5D4B]"
                />
                <span>📸 Photo Cake</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#61524B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="rounded text-[#9C5D4B] accent-[#9C5D4B]"
                />
                <span>In Stock & Available</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#61524B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded text-[#9C5D4B] accent-[#9C5D4B]"
                />
                <span>Featured Cake</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#61524B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                  className="rounded text-[#9C5D4B] accent-[#9C5D4B]"
                />
                <span>Popular / Bestseller</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#61524B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="rounded text-[#9C5D4B] accent-[#9C5D4B]"
                />
                <span>New Arrival</span>
              </label>
            </div>

          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#F0E4DC] flex items-center justify-between gap-3">
            {productToEdit ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeleting ? 'Deleting...' : 'Delete Product'}</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-[#FAF1EB] hover:bg-[#F0E4DC] text-[#332A26] border border-[#F0E4DC] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl bg-[#332A26] hover:bg-[#9C5D4B] text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#F0DDD2]" />
                <span>{isSaving ? 'Saving to Database...' : 'Save & Publish'}</span>
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
