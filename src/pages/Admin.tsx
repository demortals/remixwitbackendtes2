import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  ShoppingCart,
  Settings,
  Eye,
  Download,
  AlertTriangle,
  RefreshCw,
  Wallet,
  Star,
  MessageSquare,
  HelpCircle,
  ChevronUp,
  ChevronDown,
  Bell,
  Calendar,
  Ticket,
  Percent,
  DollarSign,
  Copy,
  Truck,
  Building2,
  CheckCircle,
  ToggleLeft,
} from "lucide-react";

import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { type Product, type VariantStock } from "@/store/productStore";
import { StarRating } from "@/components/StarRating";
import { AdminShippingPanel } from "@/components/AdminShippingPanel";
import { AdminWholesalePanel } from "@/components/AdminWholesalePanel";
import { toast } from "sonner";

// ✅ Your API-backed products hooks
import { useProducts, useProductAdmin } from "@/hooks/useProducts";

/**
 * Small helpers
 */
type ApiError = { message?: string; error?: string };

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });

  if (!res.ok) {
    let body: ApiError | null = null;
    try {
      body = (await res.json()) as ApiError;
    } catch {
      // ignore
    }

    const msg =
      body?.message ||
      body?.error ||
      `Request failed: ${res.status} ${res.statusText} (${url})`;

    const err = new Error(msg);
    // @ts-expect-error attach status for fallback decisions
    err.status = res.status;
    throw err;
  }

  return (await res.json()) as T;
}

function isHttp404(e: unknown) {
  return e instanceof Error && (e as any).status === 404;
}

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

/**
 * % off helper
 */
const calculateDiscountPercent = (originalPrice: number, salePrice: number): number => {
  if (originalPrice <= 0 || salePrice >= originalPrice) return 0;
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
};

/**
 * Demo orders for UI demonstration only (until your backend supports order management fully)
 * NOTE: Your backend already has GET /api/orders per your logs.
 * You can swap this demo out once you confirm the API response shape.
 */
const demoOrders = [
  {
    id: "ORD-DEMO-001",
    customer: "Demo Customer",
    email: "demo@example.test",
    total: 299,
    status: "pending",
    items: [{ name: "Sample Product A", quantity: 1, variant: "Default", weight: 12 }],
    date: "2024-01-15",
    supplier: "Demo Supplier",
    files: [] as string[],
    refundWallet: "",
    refundAmount: 0,
    refundNotes: "",
    shippingAddress: {
      name: "Demo Customer",
      street1: "123 Demo Street",
      street2: "",
      city: "Demo City",
      state: "XX",
      zip: "00000",
      country: "US",
      phone: "000-000-0000",
    },
    trackingNumber: "",
    trackingCarrier: "",
    trackingUrl: "",
    labelUrl: "",
  },
];

/**
 * Types for the other admin-managed resources
 * These mirror what your UI expects.
 * If your backend returns a slightly different shape, adapt the mapping in fetch below.
 */
type Review = {
  id: string;
  initials: string;
  comment: string;
  rating: number;
  date: string; // ISO string
  featured?: boolean;
  productId?: string | null;
};

type FAQ = {
  id: string;
  question: string;
  answer: string;
  order: number;
};

type NotificationType = "info" | "warning" | "success" | "promo";
type AdminNotification = {
  id: string;
  title?: string;
  message: string;
  type: NotificationType;
  startDate: string; // YYYY-MM-DD or ISO
  endDate: string; // YYYY-MM-DD or ISO
  dismissible: boolean;
  isActive: boolean;
  showOnPages: string[];
};

type DiscountType = "percentage" | "fixed" | "bogo";
type Coupon = {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxUses: number; // 0 = unlimited
  currentUses: number;
  expiresAt: string; // YYYY-MM-DD or ISO
  description?: string;
  isActive: boolean;
};

/**
 * Admin Page
 */
export default function Admin() {
  // ✅ Admin auth gate
  const [me, setMe] = useState<{ role: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiJson<{ role: string }>("/api/me");
        if (data.role !== "admin") {
          window.location.href = "/";
          return;
        }
        setMe(data);
      } catch {
        window.location.href = "/login";
      }
    })();
  }, []);

  // ✅ Products from API
  const { products, loading: productsLoading, error: productsError, refetch: refetchProducts } = useProducts();
  const { createProduct, editProduct, deleteProduct, loading: productsMutating, error: productsMutateError } =
    useProductAdmin();

  /**
   * Other resources: Reviews / FAQ / Notifications / Coupons
   * These are API-backed in this file.
   * If endpoints don’t exist yet, you’ll get a visible “missing endpoint” warning.
   */
  const [reviews, setReviews] = useState<Review[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [faqsError, setFaqsError] = useState<string | null>(null);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const [couponsError, setCouponsError] = useState<string | null>(null);

  const [missingEndpoints, setMissingEndpoints] = useState<string[]>([]);

  // Fetch helper with 404 tracking
  const markMissing = (path: string) => {
    setMissingEndpoints((prev) => (prev.includes(path) ? prev : [...prev, path]));
  };

  const fetchReviews = async () => {
    try {
      setReviewsError(null);
      const data = await apiJson<Review[]>("/api/reviews");
      setReviews(data);
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/reviews");
      setReviewsError(e instanceof Error ? e.message : "Failed to load reviews");
    }
  };

  const fetchFaqs = async () => {
    try {
      setFaqsError(null);
      const data = await apiJson<FAQ[]>("/api/faqs");
      setFaqs(data);
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/faqs");
      setFaqsError(e instanceof Error ? e.message : "Failed to load FAQs");
    }
  };

  const fetchNotifications = async () => {
    try {
      setNotificationsError(null);
      const data = await apiJson<AdminNotification[]>("/api/notifications");
      setNotifications(data);
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/notifications");
      setNotificationsError(e instanceof Error ? e.message : "Failed to load notifications");
    }
  };

  const fetchCoupons = async () => {
    try {
      setCouponsError(null);
      const data = await apiJson<Coupon[]>("/api/coupons");
      setCoupons(data);
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/coupons");
      setCouponsError(e instanceof Error ? e.message : "Failed to load coupons");
    }
  };

  useEffect(() => {
    // only fetch after auth gate resolves
    if (!me) return;
    void fetchReviews();
    void fetchFaqs();
    void fetchNotifications();
    void fetchCoupons();
    // orders are still demo here; you can swap to GET /api/orders once you confirm response shape
  }, [me]);

  // Orders (demo)
  const [orders, setOrders] = useState(demoOrders);

  /**
   * UI state
   */
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [editingReview, setEditingReview] = useState<Review | null>(null);

  const [isAddingFaq, setIsAddingFaq] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);

  const [isAddingNotification, setIsAddingNotification] = useState(false);
  const [editingNotification, setEditingNotification] = useState<AdminNotification | null>(null);

  const [isAddingCoupon, setIsAddingCoupon] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);

  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<(typeof demoOrders)[0] | null>(null);
  const [refundForm, setRefundForm] = useState({ wallet: "", amount: "", notes: "" });

  /**
   * New item forms
   */
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    hasDiscount: false,
    image: "",
    category: "",
    subcategory: "",
    variants: "",
    supplierNotes: "",
    trackInventory: false,
    stockQuantity: "",
    labTestUrl: "",
    sourcingInfo: "",
  });

  const [newFaq, setNewFaq] = useState({ question: "", answer: "" });

  const [newNotification, setNewNotification] = useState({
    title: "",
    message: "",
    type: "info" as NotificationType,
    startDate: todayISO(),
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
    dismissible: true,
    showOnPages: ["all"],
  });

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountType: "percentage" as DiscountType,
    discountValue: "",
    minOrderAmount: "",
    maxUses: "",
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    description: "",
  });

  /**
   * Product handlers (API)
   */
  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.price) {
      toast.error("Product name and price are required");
      return;
    }

    const salePrice = parseFloat(newProduct.price);
    const originalPrice =
      newProduct.hasDiscount && newProduct.originalPrice ? parseFloat(newProduct.originalPrice) : undefined;

    const variants = newProduct.variants ? newProduct.variants.split(",").map((v) => v.trim()) : undefined;

    const stockQty =
      newProduct.trackInventory && newProduct.stockQuantity
        ? parseInt(newProduct.stockQuantity)
        : newProduct.trackInventory
          ? -1
          : undefined;

    const payload: Omit<Product, "id"> = {
      name: newProduct.name,
      description: newProduct.description,
      price: salePrice,
      originalPrice,
      discountPercent: originalPrice && originalPrice > salePrice ? calculateDiscountPercent(originalPrice, salePrice) : undefined,
      image: newProduct.image || "https://images.unsplash.com/photo-1603909223429-69bb7101f420?w=600&q=80",
      category: newProduct.category || "Uncategorized",
      subcategory: newProduct.subcategory || undefined,
      inStock: true,
      trackInventory: newProduct.trackInventory,
      stockQuantity: stockQty,
      variants,
      variantStock: variants?.map((v) => ({ variant: v, quantity: stockQty ?? -1 })) as VariantStock[] | undefined,
      labTestUrl: newProduct.labTestUrl || undefined,
      sourcingInfo: newProduct.sourcingInfo || undefined,
      supplierNotes: newProduct.supplierNotes || undefined,
    };

    try {
      await createProduct(payload);
      setIsAddingProduct(false);
      toast.success("Product added");
      await refetchProducts();

      setNewProduct({
        name: "",
        description: "",
        price: "",
        originalPrice: "",
        hasDiscount: false,
        image: "",
        category: "",
        subcategory: "",
        variants: "",
        supplierNotes: "",
        trackInventory: false,
        stockQuantity: "",
        labTestUrl: "",
        sourcingInfo: "",
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to add product");
    }
  };

  const handleSaveEditProduct = async () => {
    if (!editingProduct) return;

    // normalize discount fields
    const updates: Product = { ...editingProduct };
    if (updates.originalPrice && updates.originalPrice > updates.price) {
      updates.discountPercent = calculateDiscountPercent(updates.originalPrice, updates.price);
    } else {
      updates.originalPrice = undefined;
      updates.discountPercent = undefined;
    }

    if (updates.trackInventory) {
      updates.inStock = (updates.stockQuantity ?? -1) === -1 || (updates.stockQuantity ?? 0) > 0;
    }

    try {
      await editProduct(editingProduct.id, updates);
      toast.success("Product updated");
      setEditingProduct(null);
      await refetchProducts();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update product");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteProduct(id);
      toast.success("Product removed");
      await refetchProducts();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete product");
    }
  };

  /**
   * Review handlers (API)
   */
  const updateReview = async (id: string, patch: Partial<Review>) => {
    try {
      await apiJson(`/api/reviews/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      toast.success("Review updated");
      await fetchReviews();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/reviews/:id");
      toast.error(e instanceof Error ? e.message : "Failed to update review");
    }
  };

  const removeReview = async (id: string) => {
    try {
      await apiJson(`/api/reviews/${id}`, { method: "DELETE" });
      toast.success("Review deleted");
      await fetchReviews();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/reviews/:id");
      toast.error(e instanceof Error ? e.message : "Failed to delete review");
    }
  };

  /**
   * FAQ handlers (API)
   */
  const addFaq = async (faq: { question: string; answer: string }) => {
    try {
      await apiJson(`/api/faqs`, { method: "POST", body: JSON.stringify(faq) });
      toast.success("FAQ added");
      await fetchFaqs();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/faqs");
      toast.error(e instanceof Error ? e.message : "Failed to add FAQ");
    }
  };

  const updateFaq = async (id: string, patch: Partial<FAQ>) => {
    try {
      await apiJson(`/api/faqs/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      toast.success("FAQ updated");
      await fetchFaqs();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/faqs/:id");
      toast.error(e instanceof Error ? e.message : "Failed to update FAQ");
    }
  };

  const removeFaq = async (id: string) => {
    try {
      await apiJson(`/api/faqs/${id}`, { method: "DELETE" });
      toast.success("FAQ deleted");
      await fetchFaqs();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/faqs/:id");
      toast.error(e instanceof Error ? e.message : "Failed to delete FAQ");
    }
  };

  const reorderFaqs = async (fromIndex: number, toIndex: number) => {
    // UI reorder first
    const sorted = [...faqs].sort((a, b) => a.order - b.order);
    const moved = [...sorted];
    const [item] = moved.splice(fromIndex, 1);
    moved.splice(toIndex, 0, item);

    // assign new order values 1..n
    const reOrdered = moved.map((f, idx) => ({ ...f, order: idx + 1 }));
    setFaqs(reOrdered);

    // persist (requires backend support)
    try {
      await apiJson(`/api/faqs/reorder`, { method: "POST", body: JSON.stringify({ faqs: reOrdered.map(f => ({ id: f.id, order: f.order })) }) });
      toast.success("FAQ order saved");
      await fetchFaqs();
    } catch (e) {
      // if endpoint doesn't exist, we still keep UI reorder locally but warn
      if (isHttp404(e)) markMissing("/api/faqs/reorder");
      toast.error(e instanceof Error ? e.message : "Failed to save FAQ order");
    }
  };

  /**
   * Notifications handlers (API)
   */
  const addNotification = async (n: Omit<AdminNotification, "id">) => {
    try {
      await apiJson(`/api/notifications`, { method: "POST", body: JSON.stringify(n) });
      toast.success("Notification created");
      await fetchNotifications();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/notifications");
      toast.error(e instanceof Error ? e.message : "Failed to create notification");
    }
  };

  const updateNotification = async (id: string, patch: Partial<AdminNotification>) => {
    try {
      await apiJson(`/api/notifications/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      toast.success("Notification updated");
      await fetchNotifications();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/notifications/:id");
      toast.error(e instanceof Error ? e.message : "Failed to update notification");
    }
  };

  const removeNotification = async (id: string) => {
    try {
      await apiJson(`/api/notifications/${id}`, { method: "DELETE" });
      toast.success("Notification deleted");
      await fetchNotifications();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/notifications/:id");
      toast.error(e instanceof Error ? e.message : "Failed to delete notification");
    }
  };

  const toggleNotificationActive = async (id: string) => {
    const found = notifications.find((n) => n.id === id);
    if (!found) return;
    await updateNotification(id, { isActive: !found.isActive });
  };

  /**
   * Coupons handlers (API)
   */
  const addCoupon = async (c: Omit<Coupon, "id" | "currentUses">) => {
    try {
      await apiJson(`/api/coupons`, { method: "POST", body: JSON.stringify({ ...c, currentUses: 0 }) });
      toast.success("Coupon created");
      await fetchCoupons();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/coupons");
      toast.error(e instanceof Error ? e.message : "Failed to create coupon");
    }
  };

  const updateCoupon = async (id: string, patch: Partial<Coupon>) => {
    try {
      await apiJson(`/api/coupons/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      toast.success("Coupon updated");
      await fetchCoupons();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/coupons/:id");
      toast.error(e instanceof Error ? e.message : "Failed to update coupon");
    }
  };

  const removeCoupon = async (id: string) => {
    try {
      await apiJson(`/api/coupons/${id}`, { method: "DELETE" });
      toast.success("Coupon deleted");
      await fetchCoupons();
    } catch (e) {
      if (isHttp404(e)) markMissing("/api/coupons/:id");
      toast.error(e instanceof Error ? e.message : "Failed to delete coupon");
    }
  };

  const toggleCouponActive = async (id: string) => {
    const found = coupons.find((c) => c.id === id);
    if (!found) return;
    await updateCoupon(id, { isActive: !found.isActive });
  };

  /**
   * Orders UI helpers (demo)
   */
  const updateOrderStatus = (orderId: string, status: string) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
    toast.success(`Order ${orderId} marked as ${status}`);
  };

  const openRefundDialog = (order: (typeof demoOrders)[0]) => {
    setSelectedOrder(order);
    setRefundForm({ wallet: "", amount: order.total.toString(), notes: "" });
    setRefundDialogOpen(true);
  };

  const processRefund = () => {
    if (!selectedOrder || !refundForm.wallet || !refundForm.amount) {
      toast.error("Please fill in wallet address and amount");
      return;
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.id === selectedOrder.id
          ? {
              ...order,
              status: "refunded",
              refundWallet: refundForm.wallet,
              refundAmount: parseFloat(refundForm.amount),
              refundNotes: refundForm.notes,
            }
          : order
      )
    );

    toast.success(
      `Refund initiated for ${selectedOrder.id}. Send ${refundForm.amount} USD equivalent to ${refundForm.wallet}`
    );
    setRefundDialogOpen(false);
    setSelectedOrder(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-600";
      case "paid":
        return "bg-green-500/20 text-green-600";
      case "shipped":
        return "bg-primary/20 text-primary";
      case "refunded":
        return "bg-orange-500/20 text-orange-600";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStockDisplay = (product: Product) => {
    if (!product.trackInventory) return <span className="text-muted-foreground">Unlimited</span>;
    if ((product.stockQuantity ?? 0) === 0) return <span className="text-destructive font-medium">Out of stock</span>;
    if ((product.stockQuantity ?? 0) > 0 && (product.stockQuantity ?? 0) < 5)
      return <span className="text-yellow-600 font-medium">{product.stockQuantity} left</span>;
    return <span>{product.stockQuantity} in stock</span>;
  };

  const errorsBanner = useMemo(() => {
    const all = [
      productsError,
      productsMutateError,
      reviewsError,
      faqsError,
      notificationsError,
      couponsError,
    ].filter(Boolean) as string[];

    return all.length ? all.join(" • ") : null;
  }, [productsError, productsMutateError, reviewsError, faqsError, notificationsError, couponsError]);

  if (!me) {
    // prevent flashing admin UI before auth check
    return (
      <Layout>
        <div className="container py-10">
          <div className="rounded-lg border p-4 text-sm text-muted-foreground">Checking admin access…</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 md:py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Admin Dashboard</h1>

            <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Settings className="h-4 w-4" />
                  Settings
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Admin Settings</SheetTitle>
                </SheetHeader>
                <div className="py-6 space-y-6">
                  <div className="space-y-4">
                    <h3 className="font-medium">Store Settings</h3>
                    <div className="space-y-3">
                      <div>
                        <Label>Store Name</Label>
                        <Input defaultValue="ShopFourTwenty" className="mt-1.5" />
                      </div>
                      <div>
                        <Label>Currency</Label>
                        <Input defaultValue="USD" className="mt-1.5" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-medium">Notifications</h3>
                    <div className="flex items-center justify-between">
                      <Label>Email on new order</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Low stock alerts</Label>
                      <Switch defaultChecked />
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setSettingsOpen(false);
                      toast.success("Settings saved");
                    }}
                  >
                    Save Settings
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Visible status/errors */}
          {errorsBanner && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
              {errorsBanner}
            </div>
          )}

          {/* Missing endpoint hints */}
          {missingEndpoints.length > 0 && (
            <div className="mb-4 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-700 dark:text-yellow-400">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-medium">Backend endpoints missing</p>
                  <p className="text-xs opacity-90 mt-1">
                    These routes returned 404. Create them in your API to make these sections fully database-backed:
                  </p>
                  <ul className="mt-2 text-xs list-disc pl-5 space-y-1">
                    {missingEndpoints.map((m) => (
                      <li key={m} className="font-mono">{m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <Tabs defaultValue="products" className="space-y-6">
            <TabsList>
              <TabsTrigger value="products" className="gap-2">
                <Package className="h-4 w-4" />
                Products
              </TabsTrigger>
              <TabsTrigger value="orders" className="gap-2">
                <ShoppingCart className="h-4 w-4" />
                Orders
              </TabsTrigger>
              <TabsTrigger value="reviews" className="gap-2">
                <MessageSquare className="h-4 w-4" />
                Reviews
              </TabsTrigger>
              <TabsTrigger value="faq" className="gap-2">
                <HelpCircle className="h-4 w-4" />
                FAQ
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2">
                <Bell className="h-4 w-4" />
                Notifications
              </TabsTrigger>
              <TabsTrigger value="coupons" className="gap-2">
                <Ticket className="h-4 w-4" />
                Coupons
              </TabsTrigger>
              <TabsTrigger value="wholesale" className="gap-2">
                <Building2 className="h-4 w-4" />
                Wholesale
              </TabsTrigger>
            </TabsList>

            {/* Products Tab */}
            <TabsContent value="products" className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">
                  {productsLoading ? "Loading products…" : `${products.length} products`}
                  {productsMutating ? " • Saving…" : ""}
                </p>

                <Dialog open={isAddingProduct} onOpenChange={setIsAddingProduct}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Product
                    </Button>
                  </DialogTrigger>

                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Product</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 pt-4">
                      <div>
                        <Label>Name *</Label>
                        <Input value={newProduct.name} onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))} className="mt-1.5" />
                      </div>

                      <div>
                        <Label>Description</Label>
                        <Textarea value={newProduct.description} onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))} className="mt-1.5" />
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Switch checked={newProduct.hasDiscount} onCheckedChange={(checked) => setNewProduct((p) => ({ ...p, hasDiscount: checked }))} />
                          <Label>On Sale</Label>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          {newProduct.hasDiscount && (
                            <div>
                              <Label>Original Price</Label>
                              <Input
                                type="number"
                                value={newProduct.originalPrice}
                                onChange={(e) => setNewProduct((p) => ({ ...p, originalPrice: e.target.value }))}
                                placeholder="e.g., 199"
                                className="mt-1.5"
                              />
                            </div>
                          )}

                          <div className={newProduct.hasDiscount ? "" : "col-span-2"}>
                            <Label>{newProduct.hasDiscount ? "Sale Price *" : "Price *"}</Label>
                            <Input
                              type="number"
                              value={newProduct.price}
                              onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))}
                              className="mt-1.5"
                            />
                          </div>
                        </div>

                        {newProduct.hasDiscount && newProduct.originalPrice && newProduct.price && (
                          <p className="text-sm text-destructive font-medium">
                            {calculateDiscountPercent(parseFloat(newProduct.originalPrice), parseFloat(newProduct.price))}% off
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Category</Label>
                          <Select value={newProduct.category} onValueChange={(value) => setNewProduct((p) => ({ ...p, category: value }))}>
                            <SelectTrigger className="mt-1.5">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Flower">Flower</SelectItem>
                              <SelectItem value="Edibles">Edibles</SelectItem>
                              <SelectItem value="Disposables">Disposables</SelectItem>
                              <SelectItem value="Carts">Carts</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Subcategory (optional)</Label>
                          <Select value={newProduct.subcategory} onValueChange={(value) => setNewProduct((p) => ({ ...p, subcategory: value }))}>
                            <SelectTrigger className="mt-1.5">
                              <SelectValue placeholder="Select subcategory" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Pre-Rolls">Pre-Rolls</SelectItem>
                              <SelectItem value="Chocolate">Chocolate</SelectItem>
                              <SelectItem value="Gummies">Gummies</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label>Image URL</Label>
                        <Input value={newProduct.image} onChange={(e) => setNewProduct((p) => ({ ...p, image: e.target.value }))} placeholder="https://..." className="mt-1.5" />
                      </div>

                      <div>
                        <Label>Variants (comma separated)</Label>
                        <Input value={newProduct.variants} onChange={(e) => setNewProduct((p) => ({ ...p, variants: e.target.value }))} placeholder="Black, White, Blue" className="mt-1.5" />
                      </div>

                      {/* Inventory */}
                      <div className="border-t border-border pt-4 space-y-3">
                        <h4 className="font-medium flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          Inventory
                        </h4>
                        <div className="flex items-center gap-2">
                          <Switch checked={newProduct.trackInventory} onCheckedChange={(checked) => setNewProduct((p) => ({ ...p, trackInventory: checked }))} />
                          <Label>Track inventory</Label>
                        </div>
                        {newProduct.trackInventory && (
                          <div>
                            <Label>Stock Quantity</Label>
                            <Input type="number" value={newProduct.stockQuantity} onChange={(e) => setNewProduct((p) => ({ ...p, stockQuantity: e.target.value }))} placeholder="e.g., 50" className="mt-1.5" />
                            <p className="text-xs text-muted-foreground mt-1">Leave empty for unlimited stock</p>
                          </div>
                        )}
                      </div>

                      {/* Lab/Sourcing */}
                      <div className="border-t border-border pt-4 space-y-3">
                        <h4 className="font-medium flex items-center gap-2">
                          <Eye className="h-4 w-4" />
                          Lab Results & Sourcing
                        </h4>
                        <div>
                          <Label>Lab Test URL</Label>
                          <Input value={newProduct.labTestUrl || ""} onChange={(e) => setNewProduct((p) => ({ ...p, labTestUrl: e.target.value }))} placeholder="https://link-to-coa.pdf" className="mt-1.5" />
                          <p className="text-xs text-muted-foreground mt-1">Link to Certificate of Analysis (COA)</p>
                        </div>
                        <div>
                          <Label>Sourcing Information</Label>
                          <Textarea value={newProduct.sourcingInfo || ""} onChange={(e) => setNewProduct((p) => ({ ...p, sourcingInfo: e.target.value }))} placeholder="Describe how products are sourced, safety standards..." className="mt-1.5" />
                        </div>
                      </div>

                      <div>
                        <Label>Supplier Notes (internal)</Label>
                        <Textarea value={newProduct.supplierNotes} onChange={(e) => setNewProduct((p) => ({ ...p, supplierNotes: e.target.value }))} placeholder="Supplier name, shipping time, notes..." className="mt-1.5" />
                      </div>

                      <Button onClick={() => void handleAddProduct()} className="w-full">
                        Add Product
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-4 text-sm font-medium">Product</th>
                      <th className="text-left p-4 text-sm font-medium hidden md:table-cell">Category</th>
                      <th className="text-left p-4 text-sm font-medium">Price</th>
                      <th className="text-left p-4 text-sm font-medium hidden lg:table-cell">Stock</th>
                      <th className="text-right p-4 text-sm font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-muted/50">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img src={product.image} alt={product.name} className="w-10 h-10 rounded object-cover" />
                            <span className="font-medium">{product.name}</span>
                          </div>
                        </td>

                        <td className="p-4 text-muted-foreground hidden md:table-cell">{product.category}</td>

                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className={product.discountPercent ? "text-destructive font-semibold" : ""}>${product.price}</span>
                            {product.originalPrice && (
                              <span className="text-xs text-muted-foreground line-through">${product.originalPrice}</span>
                            )}
                            {product.discountPercent && (
                              <span className="text-xs bg-destructive/10 text-destructive px-1.5 py-0.5 rounded">
                                -{product.discountPercent}%
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="p-4 text-sm hidden lg:table-cell">{getStockDisplay(product)}</td>

                        <td className="p-4">
                          <div className="flex justify-end gap-2">
                            <Dialog
                              open={editingProduct?.id === product.id}
                              onOpenChange={(open) => !open && setEditingProduct(null)}
                            >
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => setEditingProduct(product)}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>

                              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Edit Product</DialogTitle>
                                </DialogHeader>

                                {editingProduct && editingProduct.id === product.id && (
                                  <div className="space-y-4 pt-4">
                                    <div>
                                      <Label>Name</Label>
                                      <Input
                                        value={editingProduct.name}
                                        onChange={(e) => setEditingProduct((p) => (p ? { ...p, name: e.target.value } : p))}
                                        className="mt-1.5"
                                      />
                                    </div>

                                    <div className="space-y-3">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label>Original Price</Label>
                                          <Input
                                            type="number"
                                            value={editingProduct.originalPrice ?? ""}
                                            onChange={(e) =>
                                              setEditingProduct((p) =>
                                                p
                                                  ? {
                                                      ...p,
                                                      originalPrice: e.target.value ? parseFloat(e.target.value) : undefined,
                                                    }
                                                  : p
                                              )
                                            }
                                            placeholder="Leave empty for no discount"
                                            className="mt-1.5"
                                          />
                                        </div>

                                        <div>
                                          <Label>Sale Price</Label>
                                          <Input
                                            type="number"
                                            value={editingProduct.price}
                                            onChange={(e) =>
                                              setEditingProduct((p) =>
                                                p ? { ...p, price: parseFloat(e.target.value) || 0 } : p
                                              )
                                            }
                                            className="mt-1.5"
                                          />
                                        </div>
                                      </div>

                                      {editingProduct.originalPrice && editingProduct.originalPrice > editingProduct.price && (
                                        <p className="text-sm text-destructive font-medium">
                                          Auto-calculated: {calculateDiscountPercent(editingProduct.originalPrice, editingProduct.price)}% off
                                        </p>
                                      )}
                                    </div>

                                    <div className="border-t border-border pt-4 space-y-3">
                                      <h4 className="font-medium flex items-center gap-2">
                                        <Package className="h-4 w-4" />
                                        Inventory
                                      </h4>
                                      <div className="flex items-center gap-2">
                                        <Switch
                                          checked={editingProduct.trackInventory}
                                          onCheckedChange={(checked) =>
                                            setEditingProduct((p) => (p ? { ...p, trackInventory: checked } : p))
                                          }
                                        />
                                        <Label>Track inventory</Label>
                                      </div>

                                      {editingProduct.trackInventory && (
                                        <div>
                                          <Label>Stock Quantity</Label>
                                          <Input
                                            type="number"
                                            value={editingProduct.stockQuantity === -1 ? "" : editingProduct.stockQuantity ?? ""}
                                            onChange={(e) =>
                                              setEditingProduct((p) =>
                                                p ? { ...p, stockQuantity: e.target.value ? parseInt(e.target.value) : -1 } : p
                                              )
                                            }
                                            placeholder="Leave empty for unlimited"
                                            className="mt-1.5"
                                          />
                                        </div>
                                      )}
                                    </div>

                                    <div>
                                      <Label>Supplier Notes</Label>
                                      <Textarea
                                        value={editingProduct.supplierNotes || ""}
                                        onChange={(e) =>
                                          setEditingProduct((p) => (p ? { ...p, supplierNotes: e.target.value } : p))
                                        }
                                        className="mt-1.5"
                                      />
                                    </div>

                                    <Button onClick={() => void handleSaveEditProduct()} className="w-full">
                                      Save Changes
                                    </Button>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>

                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive"
                              onClick={() => void handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* Orders Tab (still demo here) */}
            <TabsContent value="orders" className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">{orders.length} orders</p>
                <Button variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  Export CSV
                </Button>
              </div>

              <div className="space-y-4">
                {orders.map((order) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-lg border border-border bg-card"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{order.id}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {order.customer} • {order.email}
                        </p>
                        <p className="text-sm text-muted-foreground">{order.date}</p>
                      </div>

                      <div className="text-right">
                        <p className="font-semibold text-lg">${order.total}</p>
                        <p className="text-xs text-muted-foreground">{order.items.length} item(s)</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-border">
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Items:</span>
                          <p>{order.items.map((i) => `${i.name}${i.variant ? ` (${i.variant})` : ""}`).join(", ")}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Supplier(s):</span>
                          <p>{order.supplier}</p>
                        </div>
                      </div>

                      {(order.status === "paid" || order.status === "pending") && !order.trackingNumber && (
                        <div className="mt-3">
                          <AdminShippingPanel
                            orderId={order.id}
                            customerAddress={order.shippingAddress}
                            items={order.items}
                            onShipped={(trackingNumber, carrier, trackingUrl, labelUrl) => {
                              setOrders((prev) =>
                                prev.map((o) =>
                                  o.id === order.id
                                    ? { ...o, status: "shipped", trackingNumber, trackingCarrier: carrier, trackingUrl, labelUrl }
                                    : o
                                )
                              );
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button size="sm" variant={order.status === "paid" ? "default" : "outline"} onClick={() => updateOrderStatus(order.id, "paid")} disabled={order.status === "refunded"}>
                        Mark Paid
                      </Button>
                      <Button size="sm" variant={order.status === "shipped" ? "default" : "outline"} onClick={() => updateOrderStatus(order.id, "shipped")} disabled={order.status === "refunded"}>
                        Mark Shipped
                      </Button>
                      {(order.status === "paid" || order.status === "shipped") && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 text-orange-600 border-orange-600 hover:bg-orange-600/10"
                          onClick={() => openRefundDialog(order)}
                        >
                          <RefreshCw className="h-3 w-3" />
                          Process Refund
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            {/* Reviews Tab (API) */}
            <TabsContent value="reviews" className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">{reviews.length} reviews</p>
                <Button variant="outline" size="sm" className="gap-2" onClick={() => void fetchReviews()}>
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </Button>
              </div>

              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-4 text-sm font-medium">Review</th>
                      <th className="text-left p-4 text-sm font-medium hidden md:table-cell">Product</th>
                      <th className="text-left p-4 text-sm font-medium">Rating</th>
                      <th className="text-left p-4 text-sm font-medium hidden lg:table-cell">Date</th>
                      <th className="text-left p-4 text-sm font-medium hidden lg:table-cell">Featured</th>
                      <th className="text-right p-4 text-sm font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {reviews.map((review) => {
                      const product = review.productId ? products.find((p) => p.id === review.productId) : null;

                      return (
                        <tr key={review.id} className="hover:bg-muted/50">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                                {review.initials}
                              </div>
                              <span className="text-sm line-clamp-2 max-w-xs">{review.comment}</span>
                            </div>
                          </td>

                          <td className="p-4 text-muted-foreground text-sm hidden md:table-cell">
                            {product ? product.name : <span className="italic">General</span>}
                          </td>

                          <td className="p-4">
                            <StarRating rating={review.rating} size="sm" />
                          </td>

                          <td className="p-4 text-sm text-muted-foreground hidden lg:table-cell">
                            {new Date(review.date).toLocaleDateString()}
                          </td>

                          <td className="p-4 hidden lg:table-cell">
                            <Switch
                              checked={review.featured || false}
                              onCheckedChange={(checked) => void updateReview(review.id, { featured: checked })}
                            />
                          </td>

                          <td className="p-4">
                            <div className="flex justify-end gap-2">
                              <Dialog
                                open={editingReview?.id === review.id}
                                onOpenChange={(open) => !open && setEditingReview(null)}
                              >
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="icon" onClick={() => setEditingReview(review)}>
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>

                                <DialogContent className="max-w-lg">
                                  <DialogHeader>
                                    <DialogTitle>Edit Review</DialogTitle>
                                  </DialogHeader>

                                  {editingReview && editingReview.id === review.id && (
                                    <div className="space-y-4 pt-4">
                                      <div>
                                        <Label>Comment</Label>
                                        <Textarea
                                          value={editingReview.comment}
                                          onChange={(e) => setEditingReview((r) => (r ? { ...r, comment: e.target.value } : r))}
                                          className="mt-1.5"
                                          rows={4}
                                        />
                                      </div>

                                      <div>
                                        <Label>Rating</Label>
                                        <div className="flex gap-2 mt-1.5">
                                          {[1, 2, 3, 4, 5].map((rating) => (
                                            <Button
                                              key={rating}
                                              type="button"
                                              variant={editingReview.rating === rating ? "default" : "outline"}
                                              size="sm"
                                              onClick={() => setEditingReview((r) => (r ? { ...r, rating } : r))}
                                            >
                                              {rating}
                                            </Button>
                                          ))}
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-2">
                                        <Switch
                                          checked={editingReview.featured || false}
                                          onCheckedChange={(checked) => setEditingReview((r) => (r ? { ...r, featured: checked } : r))}
                                        />
                                        <Label>Featured Review</Label>
                                      </div>

                                      <Button
                                        onClick={() => {
                                          void updateReview(editingReview.id, {
                                            comment: editingReview.comment,
                                            rating: editingReview.rating,
                                            featured: editingReview.featured,
                                          });
                                          setEditingReview(null);
                                        }}
                                        className="w-full"
                                      >
                                        Save Changes
                                      </Button>
                                    </div>
                                  )}
                                </DialogContent>
                              </Dialog>

                              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => void removeReview(review.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* FAQ Tab (API) */}
            <TabsContent value="faq" className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">{faqs.length} FAQs</p>

                <Dialog open={isAddingFaq} onOpenChange={setIsAddingFaq}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add FAQ
                    </Button>
                  </DialogTrigger>

                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Add New FAQ</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 pt-4">
                      <div>
                        <Label>Question *</Label>
                        <Input value={newFaq.question} onChange={(e) => setNewFaq((f) => ({ ...f, question: e.target.value }))} className="mt-1.5" />
                      </div>

                      <div>
                        <Label>Answer *</Label>
                        <Textarea value={newFaq.answer} onChange={(e) => setNewFaq((f) => ({ ...f, answer: e.target.value }))} className="mt-1.5" rows={4} />
                      </div>

                      <Button
                        onClick={() => {
                          if (!newFaq.question || !newFaq.answer) {
                            toast.error("Please fill in all fields");
                            return;
                          }
                          void addFaq(newFaq);
                          setIsAddingFaq(false);
                          setNewFaq({ question: "", answer: "" });
                        }}
                        className="w-full"
                      >
                        Add FAQ
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="bg-card rounded-xl border border-border overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground w-12">Order</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Question</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Answer</th>
                      <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {[...faqs].sort((a, b) => a.order - b.order).map((faq, index) => (
                      <tr key={faq.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-4">
                          <div className="flex flex-col gap-1">
                            <Button variant="ghost" size="icon" className="h-6 w-6" disabled={index === 0} onClick={() => void reorderFaqs(index, index - 1)}>
                              <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-6 w-6" disabled={index === faqs.length - 1} onClick={() => void reorderFaqs(index, index + 1)}>
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>

                        <td className="p-4">
                          <p className="font-medium line-clamp-2">{faq.question}</p>
                        </td>

                        <td className="p-4">
                          <p className="text-sm text-muted-foreground line-clamp-2">{faq.answer}</p>
                        </td>

                        <td className="p-4">
                          <div className="flex gap-1 justify-end">
                            <Dialog open={editingFaq?.id === faq.id} onOpenChange={(open) => !open && setEditingFaq(null)}>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => setEditingFaq(faq)}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>

                              <DialogContent className="max-w-lg">
                                <DialogHeader>
                                  <DialogTitle>Edit FAQ</DialogTitle>
                                </DialogHeader>

                                {editingFaq && editingFaq.id === faq.id && (
                                  <div className="space-y-4 pt-4">
                                    <div>
                                      <Label>Question</Label>
                                      <Input value={editingFaq.question} onChange={(e) => setEditingFaq((f) => (f ? { ...f, question: e.target.value } : f))} className="mt-1.5" />
                                    </div>

                                    <div>
                                      <Label>Answer</Label>
                                      <Textarea value={editingFaq.answer} onChange={(e) => setEditingFaq((f) => (f ? { ...f, answer: e.target.value } : f))} className="mt-1.5" rows={4} />
                                    </div>

                                    <Button
                                      onClick={() => {
                                        void updateFaq(editingFaq.id, { question: editingFaq.question, answer: editingFaq.answer });
                                        setEditingFaq(null);
                                      }}
                                      className="w-full"
                                    >
                                      Save Changes
                                    </Button>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>

                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => void removeFaq(faq.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* Notifications Tab (API) */}
            <TabsContent value="notifications" className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-muted-foreground">{notifications.length} notifications</p>
                  <p className="text-xs text-muted-foreground mt-1">Create banners for holidays, shipping delays, promotions, etc.</p>
                </div>

                <Dialog open={isAddingNotification} onOpenChange={setIsAddingNotification}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Notification
                    </Button>
                  </DialogTrigger>

                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Create Notification</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 pt-4">
                      <div>
                        <Label>Title (optional)</Label>
                        <Input value={newNotification.title} onChange={(e) => setNewNotification((n) => ({ ...n, title: e.target.value }))} className="mt-1.5" />
                      </div>

                      <div>
                        <Label>Message *</Label>
                        <Textarea value={newNotification.message} onChange={(e) => setNewNotification((n) => ({ ...n, message: e.target.value }))} className="mt-1.5" rows={3} />
                      </div>

                      <div>
                        <Label>Type</Label>
                        <Select value={newNotification.type} onValueChange={(value: NotificationType) => setNewNotification((n) => ({ ...n, type: value }))}>
                          <SelectTrigger className="mt-1.5">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="info">Info (Blue)</SelectItem>
                            <SelectItem value="warning">Warning (Yellow)</SelectItem>
                            <SelectItem value="success">Success (Green)</SelectItem>
                            <SelectItem value="promo">Promo (Brand Color)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Start Date</Label>
                          <Input type="date" value={newNotification.startDate} onChange={(e) => setNewNotification((n) => ({ ...n, startDate: e.target.value }))} className="mt-1.5" />
                        </div>
                        <div>
                          <Label>End Date</Label>
                          <Input type="date" value={newNotification.endDate} onChange={(e) => setNewNotification((n) => ({ ...n, endDate: e.target.value }))} className="mt-1.5" />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Switch checked={newNotification.dismissible} onCheckedChange={(checked) => setNewNotification((n) => ({ ...n, dismissible: checked }))} />
                        <Label>Allow users to dismiss</Label>
                      </div>

                      {newNotification.message && (
                        <div className="space-y-2">
                          <Label className="flex items-center gap-2">
                            <Eye className="h-4 w-4" />
                            Preview
                          </Label>

                          <div
                            className={`border rounded-lg px-4 py-3 ${
                              newNotification.type === "warning"
                                ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-700 dark:text-yellow-400"
                                : newNotification.type === "success"
                                  ? "bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400"
                                  : newNotification.type === "promo"
                                    ? "bg-primary/10 border-primary/30 text-primary"
                                    : "bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-400"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              {newNotification.type === "warning" ? (
                                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                              ) : newNotification.type === "success" ? (
                                <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                              ) : newNotification.type === "promo" ? (
                                <Star className="h-4 w-4 shrink-0 mt-0.5" />
                              ) : (
                                <Bell className="h-4 w-4 shrink-0 mt-0.5" />
                              )}

                              <div className="flex-1 min-w-0">
                                {newNotification.title && <p className="font-medium text-sm">{newNotification.title}</p>}
                                <p className="text-sm opacity-90">{newNotification.message}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <Button
                        onClick={() => {
                          if (!newNotification.message.trim()) {
                            toast.error("Please enter a message");
                            return;
                          }
                          void addNotification({
                            ...newNotification,
                            isActive: true,
                            showOnPages: ["all"],
                          });
                          setIsAddingNotification(false);
                          setNewNotification({
                            title: "",
                            message: "",
                            type: "info",
                            startDate: todayISO(),
                            endDate: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
                            dismissible: true,
                            showOnPages: ["all"],
                          });
                        }}
                        className="w-full"
                      >
                        Create Notification
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="rounded-lg border overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Notification</th>
                      <th className="text-left p-4 font-medium">Type</th>
                      <th className="text-left p-4 font-medium">Duration</th>
                      <th className="text-right p-4 font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {notifications.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-muted-foreground">
                          No notifications yet. Create one to display banners to your customers.
                        </td>
                      </tr>
                    ) : (
                      notifications.map((notification) => {
                        const isCurrentlyActive =
                          notification.isActive &&
                          new Date() >= new Date(notification.startDate) &&
                          new Date() <= new Date(notification.endDate);

                        return (
                          <tr key={notification.id}>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <Switch checked={notification.isActive} onCheckedChange={() => void toggleNotificationActive(notification.id)} />
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    isCurrentlyActive ? "bg-green-500/20 text-green-600" : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {isCurrentlyActive ? "Live" : notification.isActive ? "Scheduled" : "Off"}
                                </span>
                              </div>
                            </td>

                            <td className="p-4">
                              <div>
                                {notification.title && <p className="font-medium text-sm">{notification.title}</p>}
                                <p className="text-sm text-muted-foreground line-clamp-2">{notification.message}</p>
                              </div>
                            </td>

                            <td className="p-4">
                              <span
                                className={`text-xs px-2 py-1 rounded-full capitalize ${
                                  notification.type === "warning"
                                    ? "bg-yellow-500/20 text-yellow-600"
                                    : notification.type === "success"
                                      ? "bg-green-500/20 text-green-600"
                                      : notification.type === "promo"
                                        ? "bg-primary/20 text-primary"
                                        : "bg-blue-500/20 text-blue-600"
                                }`}
                              >
                                {notification.type}
                              </span>
                            </td>

                            <td className="p-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(notification.startDate).toLocaleDateString()} - {new Date(notification.endDate).toLocaleDateString()}
                              </div>
                            </td>

                            <td className="p-4">
                              <div className="flex justify-end gap-2">
                                <Dialog open={editingNotification?.id === notification.id} onOpenChange={(open) => !open && setEditingNotification(null)}>
                                  <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon" onClick={() => setEditingNotification(notification)}>
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                  </DialogTrigger>

                                  <DialogContent className="max-w-lg">
                                    <DialogHeader>
                                      <DialogTitle>Edit Notification</DialogTitle>
                                    </DialogHeader>

                                    {editingNotification && (
                                      <div className="space-y-4 pt-4">
                                        <div>
                                          <Label>Title</Label>
                                          <Input value={editingNotification.title || ""} onChange={(e) => setEditingNotification({ ...editingNotification, title: e.target.value })} className="mt-1.5" />
                                        </div>

                                        <div>
                                          <Label>Message</Label>
                                          <Textarea value={editingNotification.message} onChange={(e) => setEditingNotification({ ...editingNotification, message: e.target.value })} className="mt-1.5" rows={3} />
                                        </div>

                                        <div>
                                          <Label>Type</Label>
                                          <Select value={editingNotification.type} onValueChange={(value: NotificationType) => setEditingNotification({ ...editingNotification, type: value })}>
                                            <SelectTrigger className="mt-1.5">
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="info">Info</SelectItem>
                                              <SelectItem value="warning">Warning</SelectItem>
                                              <SelectItem value="success">Success</SelectItem>
                                              <SelectItem value="promo">Promo</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Start Date</Label>
                                            <Input type="date" value={editingNotification.startDate.split("T")[0]} onChange={(e) => setEditingNotification({ ...editingNotification, startDate: e.target.value })} className="mt-1.5" />
                                          </div>
                                          <div>
                                            <Label>End Date</Label>
                                            <Input type="date" value={editingNotification.endDate.split("T")[0]} onChange={(e) => setEditingNotification({ ...editingNotification, endDate: e.target.value })} className="mt-1.5" />
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                          <Switch checked={editingNotification.dismissible} onCheckedChange={(checked) => setEditingNotification({ ...editingNotification, dismissible: checked })} />
                                          <Label>Allow dismiss</Label>
                                        </div>

                                        <Button
                                          onClick={() => {
                                            void updateNotification(editingNotification.id, {
                                              title: editingNotification.title,
                                              message: editingNotification.message,
                                              type: editingNotification.type,
                                              startDate: editingNotification.startDate,
                                              endDate: editingNotification.endDate,
                                              dismissible: editingNotification.dismissible,
                                            });
                                            setEditingNotification(null);
                                          }}
                                          className="w-full"
                                        >
                                          Save Changes
                                        </Button>
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>

                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => void removeNotification(notification.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* Coupons Tab (API) */}
            <TabsContent value="coupons" className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-muted-foreground">{coupons.length} coupons</p>
                  <p className="text-xs text-muted-foreground mt-1">Create discount codes for promotions and customer rewards</p>
                </div>

                <Dialog open={isAddingCoupon} onOpenChange={setIsAddingCoupon}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Create Coupon
                    </Button>
                  </DialogTrigger>

                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Create Coupon</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 pt-4">
                      <div>
                        <Label>Coupon Code *</Label>
                        <Input value={newCoupon.code} onChange={(e) => setNewCoupon((c) => ({ ...c, code: e.target.value.toUpperCase() }))} className="mt-1.5 font-mono" />
                      </div>

                      <div>
                        <Label>Description</Label>
                        <Input value={newCoupon.description} onChange={(e) => setNewCoupon((c) => ({ ...c, description: e.target.value }))} className="mt-1.5" />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Discount Type</Label>
                          <Select value={newCoupon.discountType} onValueChange={(value: DiscountType) => setNewCoupon((c) => ({ ...c, discountType: value }))}>
                            <SelectTrigger className="mt-1.5">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="percentage">Percentage (%)</SelectItem>
                              <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                              <SelectItem value="bogo">Buy One Get One Free</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {newCoupon.discountType !== "bogo" && (
                          <div>
                            <Label>Discount Value *</Label>
                            <div className="relative mt-1.5">
                              <Input type="number" value={newCoupon.discountValue} onChange={(e) => setNewCoupon((c) => ({ ...c, discountValue: e.target.value }))} className="pr-8" />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                                {newCoupon.discountType === "percentage" ? "%" : "$"}
                              </span>
                            </div>
                          </div>
                        )}

                        {newCoupon.discountType === "bogo" && (
                          <div className="col-span-2">
                            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-sm">
                              <p className="font-medium text-primary">Buy One Get One Free</p>
                              <p className="text-muted-foreground mt-1">Customer gets cheapest item free when code is applied</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Min. Order Amount</Label>
                          <div className="relative mt-1.5">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                            <Input type="number" value={newCoupon.minOrderAmount} onChange={(e) => setNewCoupon((c) => ({ ...c, minOrderAmount: e.target.value }))} className="pl-7" />
                          </div>
                        </div>

                        <div>
                          <Label>Usage Limit</Label>
                          <Input type="number" value={newCoupon.maxUses} onChange={(e) => setNewCoupon((c) => ({ ...c, maxUses: e.target.value }))} placeholder="Unlimited" className="mt-1.5" />
                        </div>
                      </div>

                      <div>
                        <Label>Expires On</Label>
                        <Input type="date" value={newCoupon.expiresAt} onChange={(e) => setNewCoupon((c) => ({ ...c, expiresAt: e.target.value }))} className="mt-1.5" />
                      </div>

                      {newCoupon.code && newCoupon.discountValue && (
                        <div className="space-y-2">
                          <Label className="flex items-center gap-2">
                            <Eye className="h-4 w-4" />
                            Preview
                          </Label>

                          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-mono font-bold text-primary text-lg">{newCoupon.code}</p>
                                <p className="text-sm text-muted-foreground">
                                  {newCoupon.discountType === "percentage" ? `${newCoupon.discountValue}% off` : `$${newCoupon.discountValue} off`}
                                  {newCoupon.minOrderAmount && Number(newCoupon.minOrderAmount) > 0 ? ` on orders $${newCoupon.minOrderAmount}+` : ""}
                                </p>
                              </div>
                              <Ticket className="h-8 w-8 text-primary/50" />
                            </div>
                          </div>
                        </div>
                      )}

                      <Button
                        onClick={() => {
                          if (!newCoupon.code.trim()) {
                            toast.error("Please enter a code");
                            return;
                          }
                          if (newCoupon.discountType !== "bogo" && !newCoupon.discountValue) {
                            toast.error("Please enter a discount value");
                            return;
                          }

                          void addCoupon({
                            code: newCoupon.code.trim().toUpperCase(),
                            discountType: newCoupon.discountType,
                            discountValue: newCoupon.discountType === "bogo" ? 0 : parseFloat(newCoupon.discountValue),
                            minOrderAmount: newCoupon.minOrderAmount ? parseFloat(newCoupon.minOrderAmount) : 0,
                            maxUses: newCoupon.maxUses ? parseInt(newCoupon.maxUses) : 0,
                            expiresAt: newCoupon.expiresAt,
                            description: newCoupon.description,
                            isActive: true,
                          });

                          setIsAddingCoupon(false);
                          setNewCoupon({
                            code: "",
                            discountType: "percentage",
                            discountValue: "",
                            minOrderAmount: "",
                            maxUses: "",
                            expiresAt: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
                            description: "",
                          });
                        }}
                        className="w-full"
                      >
                        Create Coupon
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="rounded-lg border overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Code</th>
                      <th className="text-left p-4 font-medium">Discount</th>
                      <th className="text-left p-4 font-medium">Usage</th>
                      <th className="text-left p-4 font-medium">Expires</th>
                      <th className="text-right p-4 font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {coupons.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-muted-foreground">
                          No coupons yet. Create one to offer discounts to your customers.
                        </td>
                      </tr>
                    ) : (
                      coupons.map((coupon) => {
                        const isExpired = new Date() > new Date(coupon.expiresAt);
                        const isLimitReached = coupon.maxUses > 0 && coupon.currentUses >= coupon.maxUses;

                        return (
                          <tr key={coupon.id}>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <Switch checked={coupon.isActive} onCheckedChange={() => void toggleCouponActive(coupon.id)} />
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    !coupon.isActive
                                      ? "bg-muted text-muted-foreground"
                                      : isExpired
                                        ? "bg-red-500/20 text-red-600"
                                        : isLimitReached
                                          ? "bg-yellow-500/20 text-yellow-600"
                                          : "bg-green-500/20 text-green-600"
                                  }`}
                                >
                                  {!coupon.isActive ? "Off" : isExpired ? "Expired" : isLimitReached ? "Limit Reached" : "Active"}
                                </span>
                              </div>
                            </td>

                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-medium">{coupon.code}</span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => {
                                    void navigator.clipboard.writeText(coupon.code);
                                    toast.success("Copied to clipboard");
                                  }}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                              {coupon.description && <p className="text-xs text-muted-foreground mt-1">{coupon.description}</p>}
                            </td>

                            <td className="p-4">
                              <div className="flex items-center gap-1">
                                {coupon.discountType === "percentage" ? (
                                  <Percent className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                                )}
                                <span className="font-medium">
                                  {coupon.discountType === "percentage"
                                    ? `${coupon.discountValue}%`
                                    : coupon.discountType === "fixed"
                                      ? `$${coupon.discountValue}`
                                      : "BOGO"}
                                </span>
                              </div>
                              {coupon.minOrderAmount > 0 && <p className="text-xs text-muted-foreground mt-1">Min. ${coupon.minOrderAmount}</p>}
                            </td>

                            <td className="p-4 text-sm">
                              {coupon.maxUses > 0 ? (
                                <span>
                                  {coupon.currentUses} / {coupon.maxUses}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">{coupon.currentUses} uses</span>
                              )}
                            </td>

                            <td className="p-4 text-sm text-muted-foreground">{new Date(coupon.expiresAt).toLocaleDateString()}</td>

                            <td className="p-4">
                              <div className="flex justify-end gap-2">
                                <Dialog open={editingCoupon?.id === coupon.id} onOpenChange={(open) => !open && setEditingCoupon(null)}>
                                  <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon" onClick={() => setEditingCoupon(coupon)}>
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                  </DialogTrigger>

                                  <DialogContent className="max-w-lg">
                                    <DialogHeader>
                                      <DialogTitle>Edit Coupon</DialogTitle>
                                    </DialogHeader>

                                    {editingCoupon && (
                                      <div className="space-y-4 pt-4">
                                        <div>
                                          <Label>Coupon Code</Label>
                                          <Input value={editingCoupon.code} onChange={(e) => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })} className="mt-1.5 font-mono" />
                                        </div>

                                        <div>
                                          <Label>Description</Label>
                                          <Input value={editingCoupon.description || ""} onChange={(e) => setEditingCoupon({ ...editingCoupon, description: e.target.value })} className="mt-1.5" />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Discount Type</Label>
                                            <Select
                                              value={editingCoupon.discountType}
                                              onValueChange={(value: DiscountType) => setEditingCoupon({ ...editingCoupon, discountType: value })}
                                            >
                                              <SelectTrigger className="mt-1.5">
                                                <SelectValue />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="percentage">Percentage (%)</SelectItem>
                                                <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                                                <SelectItem value="bogo">BOGO</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          <div>
                                            <Label>Discount Value</Label>
                                            <Input
                                              type="number"
                                              value={editingCoupon.discountValue}
                                              onChange={(e) => setEditingCoupon({ ...editingCoupon, discountValue: parseFloat(e.target.value) || 0 })}
                                              className="mt-1.5"
                                              disabled={editingCoupon.discountType === "bogo"}
                                            />
                                          </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Min. Order Amount</Label>
                                            <Input
                                              type="number"
                                              value={editingCoupon.minOrderAmount}
                                              onChange={(e) => setEditingCoupon({ ...editingCoupon, minOrderAmount: parseFloat(e.target.value) || 0 })}
                                              className="mt-1.5"
                                            />
                                          </div>

                                          <div>
                                            <Label>Usage Limit (0 = unlimited)</Label>
                                            <Input
                                              type="number"
                                              value={editingCoupon.maxUses}
                                              onChange={(e) => setEditingCoupon({ ...editingCoupon, maxUses: parseInt(e.target.value) || 0 })}
                                              className="mt-1.5"
                                            />
                                          </div>
                                        </div>

                                        <div>
                                          <Label>Expires On</Label>
                                          <Input type="date" value={editingCoupon.expiresAt.split("T")[0]} onChange={(e) => setEditingCoupon({ ...editingCoupon, expiresAt: e.target.value })} className="mt-1.5" />
                                        </div>

                                        <div className="text-sm text-muted-foreground">Current usage: {editingCoupon.currentUses} times</div>

                                        <Button
                                          onClick={() => {
                                            void updateCoupon(editingCoupon.id, {
                                              code: editingCoupon.code,
                                              description: editingCoupon.description,
                                              discountType: editingCoupon.discountType,
                                              discountValue: editingCoupon.discountValue,
                                              minOrderAmount: editingCoupon.minOrderAmount,
                                              maxUses: editingCoupon.maxUses,
                                              expiresAt: editingCoupon.expiresAt,
                                            });
                                            setEditingCoupon(null);
                                          }}
                                          className="w-full"
                                        >
                                          Save Changes
                                        </Button>
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>

                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => void removeCoupon(coupon.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* Wholesale Tab */}
            <TabsContent value="wholesale" className="space-y-6">
              <AdminWholesalePanel />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      {/* Refund Dialog */}
      <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Process Crypto Refund
            </DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 pt-4">
              <div className="p-3 bg-muted rounded-lg text-sm">
                <p>
                  <strong>Order:</strong> {selectedOrder.id}
                </p>
                <p>
                  <strong>Customer:</strong> {selectedOrder.customer}
                </p>
                <p>
                  <strong>Original Total:</strong> ${selectedOrder.total}
                </p>
              </div>

              <div>
                <Label>Customer Wallet Address *</Label>
                <Input value={refundForm.wallet} onChange={(e) => setRefundForm((f) => ({ ...f, wallet: e.target.value }))} className="mt-1.5 font-mono text-sm" />
              </div>

              <div>
                <Label>Refund Amount (USD) *</Label>
                <Input type="number" value={refundForm.amount} onChange={(e) => setRefundForm((f) => ({ ...f, amount: e.target.value }))} className="mt-1.5" />
                <p className="text-xs text-muted-foreground mt-1">Send equivalent crypto amount at current market rate</p>
              </div>

              <div>
                <Label>Notes (internal)</Label>
                <Textarea value={refundForm.notes} onChange={(e) => setRefundForm((f) => ({ ...f, notes: e.target.value }))} className="mt-1.5" />
              </div>

              <div className="p-3 bg-yellow-500/10 rounded-lg text-sm text-yellow-700">
                <p className="font-medium">Manual Crypto Refund</p>
                <p className="text-xs mt-1">
                  After clicking "Initiate Refund", manually send the crypto amount to the wallet address provided.
                  Update notes with the transaction ID for records.
                </p>
              </div>

              <Button onClick={processRefund} className="w-full">
                Initiate Refund
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
