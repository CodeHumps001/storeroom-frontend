"use client";

import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  Smartphone,
  ShoppingBag,
  Receipt,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  XCircle,
  X,
  LayoutGrid,
  List,
  Phone,
  User,
  Tag,
} from "lucide-react";
import Link from "next/link";
import apiRequest from "@/lib/api";
import { useProducts } from "@/hooks/useProducts";
import { getToken } from "@/lib/auth";
import { Product } from "@/types";
import { useMe } from "@/hooks/Useme";
import ProductGrid from "@/components/pos/ProductGrid";
import ProductList from "@/components/pos/productList";
import ScanModal from "@/components/pos/ScanModal";
import PairPhoneModal from "@/components/pos/PairPhoneModal";
import PosHeader from "@/components/pos/PosHeader";
// import DiscountDialog, {
//   AppliedDiscount,
//   PricingPreview,
// } from "/components/pos/DiscountDialog";
import { useScanReceiver } from "@/hooks/useScanReceiver";
import { beep, resolveScan, CHANNEL_STORAGE_KEY } from "@/lib/scan";
import DiscountDialog, { AppliedDiscount, PricingPreview } from "@/components/pos/DiscountDialog";
import AddProductForm from "@/components/forms/AddProductForm";

interface CartItem {
  product: Product;
  quantity: number;
}

type PaymentMethod = "CASH" | "CARD" | "MOBILE_MONEY" | "CREDIT" | "SPLIT";
type Toast = { type: "success" | "error"; message: string } | null;
type ViewMode = "grid" | "list";
type PendingPaystackSale = {
  reference: string;
  sale: Record<string, unknown>;
  cart: CartItem[];
};

const POS_PENDING_PAYMENT_KEY = "storeroom:pos:pending-paystack-sale";

const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  label: string;
  icon: React.ElementType;
}[] = [
  { value: "CASH", label: "Cash", icon: Banknote },
  { value: "CARD", label: "Card", icon: CreditCard },
  { value: "MOBILE_MONEY", label: "Mobile Money", icon: Smartphone },
  { value: "CREDIT", label: "Credit", icon: Receipt },
  { value: "SPLIT", label: "Split", icon: ShoppingBag },
];

// Get unique categories from products
const getUniqueCategories = (products: Product[]) => {
  const categories = new Set(products.map((p) => p.category.name));
  return ["All", ...Array.from(categories)];
};

export default function POSPage() {
  const { products, loading: productsLoading, fetchProducts } = useProducts();
  const { me } = useMe();

  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [amountPaid, setAmountPaid] = useState<string>("");
  const [paymentReference, setPaymentReference] = useState("");
  const [mobileMoneyProvider, setMobileMoneyProvider] = useState("MTN MoMo");
  const [splitPayments, setSplitPayments] = useState({ CASH: "", MOBILE_MONEY: "", CARD: "" });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const [showReceipt, setShowReceipt] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [receiptTimeout, setReceiptTimeout] = useState<NodeJS.Timeout | null>(
    null,
  );
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [customerName, setCustomerName] = useState<string>("");
  const [discount, setDiscount] = useState<AppliedDiscount | null>(null);
  const [pricing, setPricing] = useState<PricingPreview | null>(null);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [pairOpen, setPairOpen] = useState(false);
  const [channel, setChannel] = useState<string | null>(null);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [unknownBarcode, setUnknownBarcode] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeBranchName, setActiveBranchName] = useState("");
  const productsRef = useRef(products);
  const searchInputRef = useRef<HTMLInputElement>(null);
  productsRef.current = products;

  // Restore this POS screen's phone-pairing code
  useEffect(() => {
    setChannel(localStorage.getItem(CHANNEL_STORAGE_KEY));
  }, []);

  useEffect(() => {
    const syncBranchName = () => {
      const selectedId = localStorage.getItem("activeBranchId");
      const selected = me?.organization.branches?.find((branch) => branch.id === selectedId);
      setActiveBranchName(selected?.name || me?.branch?.name || "Selected branch");
    };
    syncBranchName();
    window.addEventListener("storeroom:branch-change", syncBranchName);
    return () => window.removeEventListener("storeroom:branch-change", syncBranchName);
  }, [me]);

  useEffect(() => {
    if (!checkoutOpen && !scanOpen) searchInputRef.current?.focus();
  }, [checkoutOpen, scanOpen]);

  // Load saved view preference from localStorage
  useEffect(() => {
    const savedView = localStorage.getItem("posViewMode") as ViewMode;
    if (savedView && (savedView === "grid" || savedView === "list")) {
      setViewMode(savedView);
    }
  }, []);

  // Save view preference to localStorage
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem("posViewMode", mode);
  };

  // Filter products by search term and category
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.barcode ?? "").includes(searchTerm);
    const matchesCategory =
      selectedCategory === "All" || p.category.name === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = getUniqueCategories(products);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.sellingPrice * item.quantity,
    0,
  );
  const discountAmount = discount && pricing ? pricing.discountAmount : 0;
  const total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  const discountLabel =
    pricing?.discountSource === "COUPON"
      ? `Coupon ${pricing.couponCode}`
      : "Discount";
  const paid = parseFloat(amountPaid) || 0;
  const splitPaid =
    Object.values(splitPayments).reduce((sum, value) => sum + (Number(value) || 0), 0);
  const splitNeedsPaystack =
    Number(splitPayments.MOBILE_MONEY) > 0 || Number(splitPayments.CARD) > 0;
  const checkoutPaid = paymentMethod === "CREDIT" ? 0 : paymentMethod === "SPLIT" ? splitPaid : paid;
  const change = paid >= total ? paid - total : 0;
  const isChargeDisabled = cart.length === 0 || total === 0;

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((i) =>
          i.product.id === productId ? { ...i, quantity: qty } : i,
        ),
      );
    }
  };

  const removeItem = (productId: string) =>
    setCart((prev) => prev.filter((i) => i.product.id !== productId));

  const scanFeedback = (successful: boolean) => {
    beep(successful ? "ok" : "error");
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(successful ? 70 : [45, 30, 45]);
    }
  };

  // Called for every scan: this device's camera, a paired phone, or a USB scanner
  const handleScan = async (raw: string) => {
    const code = raw.trim();
    const product = resolveScan(code, productsRef.current);
    if (!product) {
      try {
        const response = await apiRequest(
          `/products/barcode/${encodeURIComponent(code)}`,
          { method: "GET" },
        );
        const found = response.data as Product;
        if (found.quantity <= 0) {
          scanFeedback(false);
          showToast("error", `${found.name} is out of stock`);
          return;
        }
        addToCart(found);
        scanFeedback(true);
        showToast("success", `Added ${found.name}`);
      } catch (err) {
        scanFeedback(false);
        if ((err as Error & { status?: number }).status === 404) {
          setUnknownBarcode(code);
          showToast("error", `No product found for "${code}"`);
        } else {
          showToast("error", err instanceof Error ? err.message : "Barcode lookup failed");
        }
      }
      return;
    }
    if (product.quantity <= 0) {
      scanFeedback(false);
      showToast("error", `${product.name} is out of stock`);
      return;
    }
    addToCart(product);
    scanFeedback(true);
    showToast("success", `Added ${product.name}`);
  };

  const { connected: phoneConnected } = useScanReceiver(channel, handleScan);

  const removeDiscount = () => {
    setDiscount(null);
    setPricing(null);
  };

  // The SERVER prices the cart and enforces the discount rules; this just shows its answer
  useEffect(() => {
    if (cart.length === 0) {
      setDiscount(null);
      setPricing(null);
      return;
    }
    if (!discount) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await apiRequest("/coupons/preview", {
          method: "POST",
          body: JSON.stringify({
            items: cart.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
            couponCode: discount.couponCode,
            manualDiscount: discount.manual,
          }),
        });
        if (!cancelled) setPricing(res.data);
      } catch (err: any) {
        if (!cancelled) {
          setDiscount(null);
          setPricing(null);
          showToast("error", err.message || "Discount no longer applies");
        }
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, discount]);

  const clearCart = () => {
    setCart([]);
    setAmountPaid("");
    setCustomerPhone("");
    setCustomerName("");
    setDiscount(null);
    setPricing(null);
  };

  const openReceipt = async (saleId: string) => {
    try {
      const token = getToken();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/sales/${saleId}/receipt`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (!response.ok) throw new Error("Failed to fetch receipt");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

      if (isMobile) {
        const link = document.createElement("a");
        link.href = url;
        link.download = `receipt-${saleId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(
          "success",
          "Receipt downloaded! Check your downloads folder.",
        );
      } else {
        window.open(url, "_blank");
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (err) {
      showToast("error", "Failed to load receipt. Please try again.");
    }
  };

  const finishSale = (saleId: string) => {
    clearCart();
    void fetchProducts();
    setShowReceipt(saleId);
    setCartOpen(false);
    setCheckoutOpen(false);
    setPaymentReference("");
    setSplitPayments({ CASH: "", MOBILE_MONEY: "", CARD: "" });
    showToast("success", "Sale completed! Receipt is ready.");

    if (receiptTimeout) clearTimeout(receiptTimeout);
    const timeout = setTimeout(() => setShowReceipt(null), 10000);
    setReceiptTimeout(timeout);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") !== "paystack") return;

    const reference = params.get("reference") || params.get("trxref");
    const rawPending = sessionStorage.getItem(POS_PENDING_PAYMENT_KEY);
    let pending: PendingPaystackSale | null = null;
    try {
      pending = rawPending ? JSON.parse(rawPending) as PendingPaystackSale : null;
    } catch {
      sessionStorage.removeItem(POS_PENDING_PAYMENT_KEY);
    }

    window.history.replaceState({}, "", window.location.pathname);
    if (!reference || !pending || pending.reference !== reference) {
      sessionStorage.removeItem(POS_PENDING_PAYMENT_KEY);
      window.setTimeout(() => {
        showToast("error", "Could not match this Paystack return to the pending sale. Please check the transaction before retrying.");
      }, 0);
      return;
    }

    void apiRequest("/sales", {
      method: "POST",
      body: JSON.stringify({
        ...pending.sale,
        paymentReference: reference,
        paystackReference: reference,
      }),
    })
      .then((response) => {
        sessionStorage.removeItem(POS_PENDING_PAYMENT_KEY);
        finishSale(response.data.id);
      })
      .catch((err: Error) => {
        sessionStorage.removeItem(POS_PENDING_PAYMENT_KEY);
        setCart(pending!.cart);
        showToast("error", err.message || "Paystack payment could not be confirmed. Verify the transaction before retrying.");
      });
  // Run once on a Paystack redirect; the pending payment is bound to this reference.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCharge = () => {
    if (isChargeDisabled) return;
    setCheckoutOpen(true);
    if (paymentMethod === "CASH" && !amountPaid) setAmountPaid(total.toFixed(2));
    if (paymentMethod === "MOBILE_MONEY" || paymentMethod === "CARD") {
      setAmountPaid(total.toFixed(2));
    }
    if (paymentMethod === "CREDIT") setAmountPaid("0");
  };

  const submitSale = async () => {
    const splitLines = Object.entries(splitPayments)
      .filter(([, value]) => Number(value) > 0)
      .map(([method, value]) => ({ method, amount: Number(value) }));
    const paidAmount = paymentMethod === "CREDIT"
      ? 0
      : paymentMethod === "SPLIT"
        ? splitLines.reduce((sum, line) => sum + line.amount, 0)
        : paid;
    if (paymentMethod === "CASH" && paidAmount < total) {
      showToast("error", "Cash received must cover the sale total");
      return;
    }
    if (paymentMethod === "SPLIT" && !splitLines.length) {
      showToast("error", "Enter at least one payment amount");
      return;
    }
    if (paymentMethod === "SPLIT" && splitNeedsPaystack) {
      showToast("error", "Use Card or Mobile Money as the payment method so Paystack can verify it.");
      return;
    }
    if (paidAmount < total && !customerName.trim()) {
      showToast("error", "Customer name is required for a credit balance");
      return;
    }
    const salePayload = {
      items: cart.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
      })),
      paymentMethod,
      amountPaid: paidAmount,
      payments: paymentMethod === "SPLIT" ? splitLines : undefined,
      customerPhone: customerPhone || undefined,
      customerName: customerName || undefined,
      couponCode: discount?.couponCode,
      manualDiscount: discount?.manual,
      branchId: localStorage.getItem("activeBranchId") || undefined,
    };

    setLoading(true);
    try {
      if (paymentMethod === "CARD" || paymentMethod === "MOBILE_MONEY") {
        const initialized = await apiRequest("/payments/pos/initialize", {
          method: "POST",
          body: JSON.stringify({
            items: salePayload.items,
            paymentMethod,
            mobileMoneyProvider,
            couponCode: salePayload.couponCode,
            manualDiscount: salePayload.manualDiscount,
            branchId: salePayload.branchId,
          }),
        });
        sessionStorage.setItem(POS_PENDING_PAYMENT_KEY, JSON.stringify({
          reference: initialized.data.reference,
          sale: { ...salePayload, amountPaid: total },
          cart,
        } satisfies PendingPaystackSale));
        window.location.assign(initialized.data.authorizationUrl);
        return;
      }

      const response = await apiRequest("/sales", {
        method: "POST",
        body: JSON.stringify({
          ...salePayload,
          paymentReference: paymentReference || undefined,
        }),
      });
      finishSale(response.data.id);
    } catch (err: any) {
      showToast("error", err.message || "Failed to process sale");
    } finally {
      setLoading(false);
    }
  };

  if (productsLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f7f6f3] dark:bg-zinc-900">
        <div className="text-center">
          <div className="mb-4 inline-flex h-12 w-12 animate-spin items-center justify-center rounded-full border-4 border-orange-500 border-t-transparent" />
          <p className="text-sm text-zinc-500">Loading POS...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f7f6f3] dark:bg-zinc-900">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed right-4 top-4 z-[70] flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
              : "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-red-600" />
          )}
          <p className="text-sm font-medium">{toast.message}</p>
          {toast.type === "error" && unknownBarcode && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAddProductOpen(true)}
              className="shrink-0"
            >
              Create product
            </Button>
          )}
        </div>
      )}

      <PosHeader
        me={me}
        cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)}
        phoneConnected={phoneConnected}
        onScan={() => setScanOpen(true)}
        onPairPhone={() => setPairOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left — Products */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Search + Category Tabs + View Toggle */}
          <div className="shrink-0 border-b border-zinc-200/80 bg-white px-4 py-4 shadow-[0_8px_24px_-24px_rgba(15,23,42,.35)] dark:border-zinc-800 dark:bg-zinc-950">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                ref={searchInputRef}
                type="text"
                placeholder={`Search ${products.length} products...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  // USB barcode scanners type the code then press Enter
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (searchTerm.trim()) void handleScan(searchTerm);
                    setSearchTerm("");
                  }
                }}
                className="h-11 rounded-xl border-zinc-200 bg-[#fbfaf8] pl-10 text-sm shadow-inner shadow-black/[0.015] focus-visible:border-orange-400 focus-visible:ring-orange-100"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category Tabs */}
            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    selectedCategory === category
                      ? "bg-orange-500 text-white"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* View Toggle + Results Count */}
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-zinc-400">
                {filteredProducts.length} of {products.length} products
              </p>
              <div className="flex gap-1 rounded-xl border border-zinc-200/80 bg-zinc-50 p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
                <button
                  onClick={() => handleViewModeChange("grid")}
                  className={`rounded-md p-1.5 transition-all ${
                    viewMode === "grid"
                      ? "bg-orange-500 text-white"
                      : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleViewModeChange("list")}
                  className={`rounded-md p-1.5 transition-all ${
                    viewMode === "list"
                      ? "bg-orange-500 text-white"
                      : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product area */}
          <div className="flex-1 overflow-y-auto p-4 pb-24 lg:p-5 lg:pb-5">
            {viewMode === "grid" ? (
              <ProductGrid
                products={filteredProducts}
                onAddToCart={addToCart}
              />
            ) : (
              <ProductList
                products={filteredProducts}
                onAddToCart={addToCart}
              />
            )}
          </div>
        </div>

        {/* Right — Cart (desktop) */}
        <div className="hidden w-80 shrink-0 flex-col border-l border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-950 lg:flex xl:w-96">
          <CartPanel
            cart={cart}
            total={total}
            subtotal={subtotal}
            discountAmount={discountAmount}
            discountLabel={discountLabel}
            onOpenDiscount={() => setDiscountOpen(true)}
            onRemoveDiscount={removeDiscount}
            paid={paid}
            amountPaid={amountPaid}
            setAmountPaid={setAmountPaid}
            change={change}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            updateQuantity={updateQuantity}
            removeItem={removeItem}
            clearCart={clearCart}
            handleCharge={handleCharge}
            isChargeDisabled={isChargeDisabled}
            loading={loading}
            showReceipt={showReceipt}
            onPrintReceipt={openReceipt}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            customerName={customerName}
            setCustomerName={setCustomerName}
          />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-zinc-200/80 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_-28px_rgba(15,23,42,.6)] backdrop-blur-xl lg:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="min-w-0">
          <p className="truncate text-xs text-zinc-500">{activeBranchName} · {cart.reduce((sum, item) => sum + item.quantity, 0)} items</p>
          <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">GHS {total.toFixed(2)}</p>
        </div>
        <Button
          onClick={() => setCartOpen(true)}
          disabled={cart.length === 0}
          className="bg-orange-500 text-white hover:bg-orange-600"
        >
          View Cart / Charge
        </Button>
      </div>

      {checkoutOpen && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4">
          <div           className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-[28px] dark:bg-zinc-950">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold">Checkout</h2>
                <p className="text-sm text-zinc-500">Total due: GHS {total.toFixed(2)}</p>
              </div>
              <button onClick={() => setCheckoutOpen(false)} aria-label="Close checkout" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PAYMENT_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => {
                    setPaymentMethod(value);
                    if (value === "CREDIT") setAmountPaid("0");
                    else if (value !== "SPLIT") setAmountPaid(total.toFixed(2));
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold ${
                    paymentMethod === value
                      ? "border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300"
                      : "border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  <Icon className="h-4 w-4" />{label}
                </button>
              ))}
            </div>

            {paymentMethod === "CASH" && (
              <div className="mt-4 space-y-3">
                <label className="block text-xs font-medium text-zinc-500">Cash received (GHS)</label>
                <Input type="number" min="0" step="0.01" value={amountPaid} onChange={(event) => setAmountPaid(event.target.value)} />
                <div className="grid grid-cols-3 gap-2">
                  {[["Exact", total], ["GHS 10", 10], ["GHS 20", 20], ["GHS 50", 50], ["GHS 100", 100], ["GHS 200", 200]].map(([label, amount]) => (
                    <Button key={String(label)} type="button" variant="outline" onClick={() => setAmountPaid(Number(amount).toFixed(2))}>{label}</Button>
                  ))}
                </div>
                <p className="text-sm font-semibold text-emerald-600">Change due: GHS {Math.max(0, paid - total).toFixed(2)}</p>
              </div>
            )}

            {(paymentMethod === "MOBILE_MONEY" || paymentMethod === "CARD") && (
              <div className="mt-4 space-y-3">
                {paymentMethod === "MOBILE_MONEY" && (
                  <select className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" value={mobileMoneyProvider} onChange={(event) => setMobileMoneyProvider(event.target.value)}>
                    <option>MTN MoMo</option>
                    <option>Telecel Cash</option>
                    <option>AT Money</option>
                  </select>
                )}
                <p className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-orange-800 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-200">
                  Pay GHS {total.toFixed(2)} securely with Paystack. You’ll return here after the payment is confirmed.
                </p>
              </div>
            )}

            {paymentMethod === "SPLIT" && (
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {(["CASH"] as const).map((method) => (
                  <label key={method} className="text-xs text-zinc-500">
                    Cash
                    <Input className="mt-1" type="number" min="0" step="0.01" value={splitPayments[method]} onChange={(event) => setSplitPayments((current) => ({ ...current, [method]: event.target.value }))} />
                  </label>
                ))}
                <p className="text-sm font-semibold sm:col-span-3">Paid: GHS {splitPaid.toFixed(2)}</p>
                <p className="text-xs text-zinc-500 sm:col-span-3">To take a Card or Mobile Money payment, select that method so Paystack can confirm it.</p>
              </div>
            )}

            {(paymentMethod === "CREDIT" || checkoutPaid < total) && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Customer name *" required />
                <Input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="Customer phone" />
              </div>
            )}

            <Button
              onClick={submitSale}
              disabled={
                loading ||
                (paymentMethod === "CASH" && checkoutPaid < total) ||
                ((paymentMethod === "CREDIT" || checkoutPaid < total) && !customerName.trim()) ||
                (paymentMethod === "SPLIT" && (splitPaid <= 0 || splitNeedsPaystack))
              }
              className="mt-5 h-11 w-full bg-orange-500 font-semibold text-white hover:bg-orange-600"
            >
              {loading ? "Processing..." : paymentMethod === "CREDIT" ? "Record Credit Sale" : paymentMethod === "CARD" || paymentMethod === "MOBILE_MONEY" ? "Pay with Paystack" : "Complete Sale"}
            </Button>
          </div>
        </div>
      )}

      <ScanModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onScan={handleScan}
      />
      <PairPhoneModal
        open={pairOpen}
        onClose={() => setPairOpen(false)}
        channel={channel}
        onChannelChange={setChannel}
        connected={phoneConnected}
      />

      <DiscountDialog
        open={discountOpen}
        onClose={() => setDiscountOpen(false)}
        items={cart.map((i) => ({ productId: i.product.id, quantity: i.quantity }))}
        role={me?.role}
        onApply={(d, p) => {
          setDiscount(d);
          setPricing(p);
          showToast("success", "Discount applied");
        }}
      />
      <AddProductForm
        open={addProductOpen}
        onClose={() => {
          setAddProductOpen(false);
          setUnknownBarcode("");
        }}
        onSuccess={() => {
          setAddProductOpen(false);
          setUnknownBarcode("");
          void fetchProducts();
        }}
        initialBarcode={unknownBarcode}
      />

      {/* Mobile Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setCartOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 flex h-[min(90vh,760px)] flex-col rounded-t-[28px] bg-white shadow-2xl dark:bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <h2 className="font-semibold">Current Order</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto">
              <CartPanel
                cart={cart}
                total={total}
            subtotal={subtotal}
            discountAmount={discountAmount}
            discountLabel={discountLabel}
            onOpenDiscount={() => setDiscountOpen(true)}
            onRemoveDiscount={removeDiscount}
                paid={paid}
                amountPaid={amountPaid}
                setAmountPaid={setAmountPaid}
                change={change}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                updateQuantity={updateQuantity}
                removeItem={removeItem}
                clearCart={clearCart}
                handleCharge={handleCharge}
                isChargeDisabled={isChargeDisabled}
                loading={loading}
                showReceipt={showReceipt}
                onPrintReceipt={openReceipt}
                customerPhone={customerPhone}
                setCustomerPhone={setCustomerPhone}
                customerName={customerName}
                setCustomerName={setCustomerName}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Cart Panel ────────────────────────────────────────────────────────────────

interface CartPanelProps {
  cart: CartItem[];
  total: number;
  subtotal: number;
  discountAmount: number;
  discountLabel: string;
  onOpenDiscount: () => void;
  onRemoveDiscount: () => void;
  paid: number;
  amountPaid: string;
  setAmountPaid: (v: string) => void;
  change: number;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (v: PaymentMethod) => void;
  updateQuantity: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  handleCharge: () => void;
  isChargeDisabled: boolean;
  loading: boolean;
  showReceipt: string | null;
  onPrintReceipt: (saleId: string) => void;
  customerPhone: string;
  setCustomerPhone: (v: string) => void;
  customerName: string;
  setCustomerName: (v: string) => void;
}

function CartPanel({
  cart,
  total,
  subtotal,
  discountAmount,
  discountLabel,
  onOpenDiscount,
  onRemoveDiscount,
  paid,
  amountPaid,
  setAmountPaid,
  change,
  paymentMethod,
  setPaymentMethod,
  updateQuantity,
  removeItem,
  clearCart,
  handleCharge,
  isChargeDisabled,
  loading,
  showReceipt,
  onPrintReceipt,
  customerPhone,
  setCustomerPhone,
  customerName,
  setCustomerName,
}: CartPanelProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Cart header */}
      <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-zinc-500" />
          <span className="text-sm font-semibold">
            Order
            {cart.length > 0 && (
              <span className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </span>
        </div>
        {cart.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-red-500 hover:text-red-600"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <ShoppingBag className="h-10 w-10 text-zinc-200 dark:text-zinc-700" />
            <p className="mt-2 text-sm font-medium text-zinc-400">
              Cart is empty
            </p>
            <p className="text-xs text-zinc-300 dark:text-zinc-600">
              Tap a product to add it
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center gap-2 rounded-lg border border-zinc-100 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex-1 min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.product.name}
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    GHS {item.product.sellingPrice.toFixed(2)} each
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:border-orange-400 hover:text-orange-500 dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity + 1)
                    }
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:border-orange-400 hover:text-orange-500 dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    GHS {(item.product.sellingPrice * item.quantity).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="text-zinc-300 hover:text-red-500 dark:text-zinc-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary + Payment */}
      <div className="shrink-0 border-t border-zinc-100 dark:border-zinc-800">
        {/* Customer Info Section */}
        <div className="space-y-2 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
          <Label className="text-xs font-medium text-zinc-500 flex items-center gap-1">
            <Phone className="h-3 w-3" />
            Customer Phone (for SMS receipt)
          </Label>
          <Input
            type="tel"
            placeholder="e.g., 024XXXXXXX"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="h-8 text-sm"
          />
          <Input
            type="text"
            placeholder="Customer name (optional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="h-8 text-sm"
          />
        </div>

        {/* Subtotal / discount */}
        {cart.length > 0 && (
          <div className="space-y-1.5 border-b border-zinc-100 px-4 py-3 text-sm dark:border-zinc-800">
            <div className="flex justify-between text-zinc-500">
              <span>Subtotal</span>
              <span>GHS {subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 ? (
              <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                <span className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" />
                  {discountLabel}
                  <button
                    onClick={onRemoveDiscount}
                    className="text-zinc-400 hover:text-red-500"
                    aria-label="Remove discount"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
                <span>- GHS {discountAmount.toFixed(2)}</span>
              </div>
            ) : (
              <button
                onClick={onOpenDiscount}
                className="flex items-center gap-1.5 text-xs font-medium text-orange-500 hover:text-orange-600"
              >
                <Tag className="h-3.5 w-3.5" />
                Add discount or coupon
              </button>
            )}
          </div>
        )}

        {/* Total */}
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm font-medium text-zinc-500">Total</span>
          <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            GHS {total.toFixed(2)}
          </span>
        </div>

        {/* Payment + Charge */}
        <div className="space-y-3 px-4 pb-4">
          {/* Payment method */}
          <div className="grid grid-cols-3 gap-1.5">
            {PAYMENT_OPTIONS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setPaymentMethod(value)}
                className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-[10px] font-semibold transition-all ${
                  paymentMethod === value
                    ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400"
                    : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Amount paid */}
          <div>
            <Label className="mb-1 block text-xs font-medium text-zinc-500">
              Amount Paid (GHS)
            </Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder={`Min: ${total.toFixed(2)}`}
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              className="h-9 text-sm"
            />
          </div>

          {/* Change */}
          {paid >= total && total > 0 && (
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 dark:bg-emerald-950/20">
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Change
              </span>
              <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                GHS {change.toFixed(2)}
              </span>
            </div>
          )}

          {/* Insufficient amount warning */}
          {paid > 0 && paid < total && (
            <div className="flex items-center justify-between rounded-lg bg-red-50 px-3 py-2 dark:bg-red-950/20">
              <span className="text-xs font-medium text-red-600 dark:text-red-400">
                Short by
              </span>
              <span className="text-sm font-bold text-red-600 dark:text-red-400">
                GHS {(total - paid).toFixed(2)}
              </span>
            </div>
          )}

          {/* Charge button */}
          <button
            onClick={handleCharge}
            disabled={isChargeDisabled || loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-3 text-sm font-semibold text-white transition-all hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-black dark:hover:bg-orange-500 dark:hover:text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>Charge · GHS {total.toFixed(2)}</>
            )}
          </button>

          {/* Receipt button - shown after successful charge */}
          {showReceipt && (
            <button
              onClick={() => onPrintReceipt(showReceipt)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-emerald-500 bg-white py-3 text-sm font-semibold text-emerald-600 transition-all hover:bg-emerald-50 dark:border-emerald-600 dark:bg-transparent dark:text-emerald-400 dark:hover:bg-emerald-950/20"
            >
              <Receipt className="h-4 w-4" />
              Print Receipt
            </button>
          )}
        </div>
      </div>
    </div>
  );
}