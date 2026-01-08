import { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X, Building2, Users, ShoppingBag, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWholesaleAccountStore, WholesaleAccount } from '@/store/wholesaleAccountStore';
import { useWholesaleOrderStore, WholesaleOrder } from '@/store/wholesaleOrderStore';
import { useWholesaleInventoryStore, WholesaleProduct } from '@/store/wholesaleInventoryStore';
import { toast } from 'sonner';

const discountTiers = {
  bronze: { label: 'Bronze', discount: '10%', color: 'bg-amber-700/20 text-amber-700' },
  silver: { label: 'Silver', discount: '15%', color: 'bg-slate-400/20 text-slate-600' },
  gold: { label: 'Gold', discount: '20%', color: 'bg-yellow-500/20 text-yellow-600' },
  platinum: { label: 'Platinum', discount: '25%', color: 'bg-purple-500/20 text-purple-600' },
};

const orderStatusColors: Record<WholesaleOrder['status'], string> = {
  pending: 'bg-yellow-500/20 text-yellow-600',
  confirmed: 'bg-blue-500/20 text-blue-600',
  processing: 'bg-orange-500/20 text-orange-600',
  shipped: 'bg-primary/20 text-primary',
  delivered: 'bg-green-500/20 text-green-600',
  cancelled: 'bg-destructive/20 text-destructive',
};

const categories = ['Accessories', 'Electronics', 'Apparel', 'Home', 'Other'];

export const AdminWholesalePanel = () => {
  const { accounts, addAccount, updateAccount, removeAccount, toggleApproval } = useWholesaleAccountStore();
  const { orders, updateOrderStatus } = useWholesaleOrderStore();
  const { products: wholesaleProducts, addProduct: addWholesaleProduct, updateProduct: updateWholesaleProduct, removeProduct: removeWholesaleProduct } = useWholesaleInventoryStore();
  
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [editingAccount, setEditingAccount] = useState<WholesaleAccount | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<WholesaleProduct | null>(null);
  
  const [newAccount, setNewAccount] = useState({
    email: '',
    password: '',
    companyName: '',
    contactName: '',
    phone: '',
    isApproved: false,
    discountTier: 'bronze' as WholesaleAccount['discountTier'],
    notes: '',
  });

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: 'Accessories',
    retailPrice: 0,
    wholesalePrice: 0,
    minOrderQuantity: 1,
    stockQuantity: 0,
    image: '',
    variants: '',
    isActive: true,
  });

  const handleAddAccount = async () => {
    if (!newAccount.email || !newAccount.password || !newAccount.companyName) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await addAccount(newAccount);
      setIsAddingAccount(false);
      setNewAccount({
        email: '',
        password: '',
        companyName: '',
        contactName: '',
        phone: '',
        isApproved: false,
        discountTier: 'bronze',
        notes: '',
      });
      toast.success('Wholesale account created');
    } catch (error) {
      toast.error('Failed to create account');
    }
  };

  const handleUpdateAccount = async () => {
    if (!editingAccount) return;

    try {
      await updateAccount(editingAccount.id, editingAccount);
      setEditingAccount(null);
      toast.success('Account updated');
    } catch (error) {
      toast.error('Failed to update account');
    }
  };

  const handleDeleteAccount = async (id: string) => {
    try {
      await removeAccount(id);
      toast.success('Account deleted');
    } catch (error) {
      toast.error('Failed to delete account');
    }
  };

  const handleToggleApproval = async (id: string) => {
    try {
      await toggleApproval(id);
      toast.success('Account status updated');
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: WholesaleOrder['status']) => {
    try {
      await updateOrderStatus(orderId, status);
      toast.success(`Order status updated to ${status}`);
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const handleAddProduct = async () => {
    if (!newProduct.name || newProduct.wholesalePrice <= 0) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await addWholesaleProduct({
        ...newProduct,
        variants: newProduct.variants ? newProduct.variants.split(',').map(v => v.trim()).filter(Boolean) : undefined,
      });
      setIsAddingProduct(false);
      setNewProduct({
        name: '',
        description: '',
        category: 'Accessories',
        retailPrice: 0,
        wholesalePrice: 0,
        minOrderQuantity: 1,
        stockQuantity: 0,
        image: '',
        variants: '',
        isActive: true,
      });
      toast.success('Wholesale product added');
    } catch (error) {
      toast.error('Failed to add product');
    }
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;

    try {
      await updateWholesaleProduct(editingProduct.id, editingProduct);
      setEditingProduct(null);
      toast.success('Product updated');
    } catch (error) {
      toast.error('Failed to update product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await removeWholesaleProduct(id);
      toast.success('Product deleted');
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  return (
    <Tabs defaultValue="accounts" className="space-y-6">
      <TabsList>
        <TabsTrigger value="accounts" className="gap-2">
          <Users className="h-4 w-4" />
          Accounts
        </TabsTrigger>
        <TabsTrigger value="orders" className="gap-2">
          <ShoppingBag className="h-4 w-4" />
          Orders
        </TabsTrigger>
        <TabsTrigger value="inventory" className="gap-2">
          <Package className="h-4 w-4" />
          Inventory
        </TabsTrigger>
      </TabsList>

      {/* Accounts Tab */}
      <TabsContent value="accounts" className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-muted-foreground">{accounts.length} wholesale accounts</p>
          <Dialog open={isAddingAccount} onOpenChange={setIsAddingAccount}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Account
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Wholesale Account</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Company Name *</Label>
                  <Input
                    value={newAccount.companyName}
                    onChange={(e) => setNewAccount((p) => ({ ...p, companyName: e.target.value }))}
                    className="mt-1.5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      value={newAccount.email}
                      onChange={(e) => setNewAccount((p) => ({ ...p, email: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Password *</Label>
                    <Input
                      type="password"
                      value={newAccount.password}
                      onChange={(e) => setNewAccount((p) => ({ ...p, password: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Contact Name</Label>
                    <Input
                      value={newAccount.contactName}
                      onChange={(e) => setNewAccount((p) => ({ ...p, contactName: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input
                      value={newAccount.phone}
                      onChange={(e) => setNewAccount((p) => ({ ...p, phone: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div>
                  <Label>Discount Tier</Label>
                  <Select
                    value={newAccount.discountTier}
                    onValueChange={(value) => setNewAccount((p) => ({ ...p, discountTier: value as WholesaleAccount['discountTier'] }))}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(discountTiers).map(([key, tier]) => (
                        <SelectItem key={key} value={key}>
                          {tier.label} ({tier.discount} off)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={newAccount.isApproved}
                    onCheckedChange={(checked) => setNewAccount((p) => ({ ...p, isApproved: checked }))}
                  />
                  <Label>Approved (can log in and order)</Label>
                </div>
                <div>
                  <Label>Notes</Label>
                  <Textarea
                    value={newAccount.notes}
                    onChange={(e) => setNewAccount((p) => ({ ...p, notes: e.target.value }))}
                    className="mt-1.5"
                    placeholder="Internal notes about this account..."
                  />
                </div>
                <Button className="w-full" onClick={handleAddAccount}>
                  Create Account
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Account Edit Dialog */}
        <Dialog open={!!editingAccount} onOpenChange={(open) => !open && setEditingAccount(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Wholesale Account</DialogTitle>
            </DialogHeader>
            {editingAccount && (
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Company Name</Label>
                  <Input
                    value={editingAccount.companyName}
                    onChange={(e) => setEditingAccount({ ...editingAccount, companyName: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={editingAccount.email}
                      onChange={(e) => setEditingAccount({ ...editingAccount, email: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Password</Label>
                    <Input
                      type="password"
                      value={editingAccount.password}
                      onChange={(e) => setEditingAccount({ ...editingAccount, password: e.target.value })}
                      className="mt-1.5"
                      placeholder="Leave blank to keep current"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Contact Name</Label>
                    <Input
                      value={editingAccount.contactName}
                      onChange={(e) => setEditingAccount({ ...editingAccount, contactName: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input
                      value={editingAccount.phone}
                      onChange={(e) => setEditingAccount({ ...editingAccount, phone: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div>
                  <Label>Discount Tier</Label>
                  <Select
                    value={editingAccount.discountTier}
                    onValueChange={(value) => setEditingAccount({ ...editingAccount, discountTier: value as WholesaleAccount['discountTier'] })}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(discountTiers).map(([key, tier]) => (
                        <SelectItem key={key} value={key}>
                          {tier.label} ({tier.discount} off)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editingAccount.isApproved}
                    onCheckedChange={(checked) => setEditingAccount({ ...editingAccount, isApproved: checked })}
                  />
                  <Label>Approved</Label>
                </div>
                <div>
                  <Label>Notes</Label>
                  <Textarea
                    value={editingAccount.notes}
                    onChange={(e) => setEditingAccount({ ...editingAccount, notes: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
                <Button className="w-full" onClick={handleUpdateAccount}>
                  Save Changes
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Accounts List */}
        <div className="space-y-3">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between p-4 rounded-lg border border-border bg-card"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{account.companyName}</span>
                    <Badge className={discountTiers[account.discountTier].color}>
                      {discountTiers[account.discountTier].label}
                    </Badge>
                    {account.isApproved ? (
                      <Badge className="bg-green-500/20 text-green-600">
                        <Check className="h-3 w-3 mr-1" />
                        Approved
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-500/20 text-yellow-600">
                        <X className="h-3 w-3 mr-1" />
                        Pending
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {account.email} • {account.contactName || 'No contact'}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleApproval(account.id)}
                >
                  {account.isApproved ? 'Revoke' : 'Approve'}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setEditingAccount(account)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteAccount(account.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
          {accounts.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No wholesale accounts yet. Add your first account above.
            </div>
          )}
        </div>
      </TabsContent>

      {/* Orders Tab */}
      <TabsContent value="orders" className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-muted-foreground">{orders.length} wholesale orders</p>
        </div>

        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="p-4 rounded-lg border border-border bg-card space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium">{order.orderNumber}</span>
                    <Badge className={orderStatusColors[order.status]}>
                      {order.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {order.companyName} • {order.createdAt}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">${order.total.toFixed(2)}</div>
                  <div className="text-sm text-green-600">-${order.discount.toFixed(2)} discount</div>
                </div>
              </div>

              <div className="text-sm">
                <span className="text-muted-foreground">Items: </span>
                {order.items.map((item, i) => (
                  <span key={i}>
                    {item.quantity}x {item.productName}
                    {i < order.items.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </div>

              {order.trackingNumber && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Tracking: </span>
                  {order.trackingCarrier} - {order.trackingNumber}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Select
                  value={order.status}
                  onValueChange={(value) => handleUpdateOrderStatus(order.id, value as WholesaleOrder['status'])}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
          {orders.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No wholesale orders yet.
            </div>
          )}
        </div>
      </TabsContent>

      {/* Inventory Tab */}
      <TabsContent value="inventory" className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-muted-foreground">{wholesaleProducts.length} wholesale products</p>
          <Dialog open={isAddingProduct} onOpenChange={setIsAddingProduct}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Wholesale Product</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Product Name *</Label>
                  <Input
                    value={newProduct.name}
                    onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={newProduct.description}
                    onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select
                    value={newProduct.category}
                    onValueChange={(value) => setNewProduct((p) => ({ ...p, category: value }))}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Retail Price ($)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={newProduct.retailPrice || ''}
                      onChange={(e) => setNewProduct((p) => ({ ...p, retailPrice: parseFloat(e.target.value) || 0 }))}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Wholesale Price ($) *</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={newProduct.wholesalePrice || ''}
                      onChange={(e) => setNewProduct((p) => ({ ...p, wholesalePrice: parseFloat(e.target.value) || 0 }))}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Order Qty</Label>
                    <Input
                      type="number"
                      min="1"
                      value={newProduct.minOrderQuantity}
                      onChange={(e) => setNewProduct((p) => ({ ...p, minOrderQuantity: parseInt(e.target.value) || 1 }))}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Stock Quantity</Label>
                    <Input
                      type="number"
                      min="0"
                      value={newProduct.stockQuantity}
                      onChange={(e) => setNewProduct((p) => ({ ...p, stockQuantity: parseInt(e.target.value) || 0 }))}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div>
                  <Label>Image URL</Label>
                  <Input
                    value={newProduct.image}
                    onChange={(e) => setNewProduct((p) => ({ ...p, image: e.target.value }))}
                    className="mt-1.5"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label>Variants (comma-separated)</Label>
                  <Input
                    value={newProduct.variants}
                    onChange={(e) => setNewProduct((p) => ({ ...p, variants: e.target.value }))}
                    className="mt-1.5"
                    placeholder="Small, Medium, Large"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={newProduct.isActive}
                    onCheckedChange={(checked) => setNewProduct((p) => ({ ...p, isActive: checked }))}
                  />
                  <Label>Active (visible to wholesale customers)</Label>
                </div>
                <Button className="w-full" onClick={handleAddProduct}>
                  Add Product
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Edit Product Dialog */}
        <Dialog open={!!editingProduct} onOpenChange={(open) => !open && setEditingProduct(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Wholesale Product</DialogTitle>
            </DialogHeader>
            {editingProduct && (
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Product Name</Label>
                  <Input
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select
                    value={editingProduct.category}
                    onValueChange={(value) => setEditingProduct({ ...editingProduct, category: value })}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Retail Price ($)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingProduct.retailPrice}
                      onChange={(e) => setEditingProduct({ ...editingProduct, retailPrice: parseFloat(e.target.value) || 0 })}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Wholesale Price ($)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingProduct.wholesalePrice}
                      onChange={(e) => setEditingProduct({ ...editingProduct, wholesalePrice: parseFloat(e.target.value) || 0 })}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Order Qty</Label>
                    <Input
                      type="number"
                      min="1"
                      value={editingProduct.minOrderQuantity}
                      onChange={(e) => setEditingProduct({ ...editingProduct, minOrderQuantity: parseInt(e.target.value) || 1 })}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label>Stock Quantity</Label>
                    <Input
                      type="number"
                      min="0"
                      value={editingProduct.stockQuantity}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stockQuantity: parseInt(e.target.value) || 0 })}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div>
                  <Label>Image URL</Label>
                  <Input
                    value={editingProduct.image}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Variants (comma-separated)</Label>
                  <Input
                    value={editingProduct.variants?.join(', ') || ''}
                    onChange={(e) => setEditingProduct({ 
                      ...editingProduct, 
                      variants: e.target.value ? e.target.value.split(',').map(v => v.trim()).filter(Boolean) : undefined 
                    })}
                    className="mt-1.5"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editingProduct.isActive}
                    onCheckedChange={(checked) => setEditingProduct({ ...editingProduct, isActive: checked })}
                  />
                  <Label>Active</Label>
                </div>
                <Button className="w-full" onClick={handleUpdateProduct}>
                  Save Changes
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Products List */}
        <div className="space-y-3">
          {wholesaleProducts.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between p-4 rounded-lg border border-border bg-card"
            >
              <div className="flex items-center gap-4">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-12 w-12 rounded-md object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
                    <Package className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{product.name}</span>
                    <Badge variant="outline">{product.category}</Badge>
                    {product.isActive ? (
                      <Badge className="bg-green-500/20 text-green-600">Active</Badge>
                    ) : (
                      <Badge className="bg-muted text-muted-foreground">Inactive</Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground flex gap-4">
                    <span>Retail: ${product.retailPrice.toFixed(2)}</span>
                    <span className="text-primary font-medium">Wholesale: ${product.wholesalePrice.toFixed(2)}</span>
                    <span>MOQ: {product.minOrderQuantity}</span>
                    <span>Stock: {product.stockQuantity}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setEditingProduct(product)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteProduct(product.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
          {wholesaleProducts.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No wholesale products yet. Add your first product above.
            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
};
