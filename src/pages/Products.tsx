import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Package, Leaf, Cookie, Wind, Disc3 } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { ProductCard } from '@/components/ProductCard';
import { SearchInput } from '@/components/SearchInput';
import { EmptyState } from '@/components/ErrorState';
import { useProductStore } from '@/store/productStore';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

// Category icons mapping
const categoryIcons: Record<string, React.ElementType> = {
  'All': Package,
  'Flower': Leaf,
  'Edibles': Cookie,
  'Disposables': Wind,
  'Carts': Disc3,
};

// Subcategory icons mapping
const subcategoryIcons: Record<string, React.ElementType> = {
  'Pre-Rolls': Wind,
  'Chocolate': Cookie,
  'Gummies': Cookie,
};

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  
  const category = searchParams.get('category');
  const subcategory = searchParams.get('subcategory');
  const products = useProductStore((state) => state.products);

  // Categories with subcategories
  const categoryStructure = useMemo(() => ({
    'Flower': ['Pre-Rolls'],
    'Edibles': ['Chocolate', 'Gummies'],
    'Disposables': [],
    'Carts': [],
  }), []);

  const categories = useMemo(() => 
    ['All', ...Object.keys(categoryStructure)],
    [categoryStructure]
  );
  
  const filteredProducts = useMemo(() => {
    let result = products;
    
    // Filter by category
    if (category) {
      result = result.filter((p) => p.category === category);
    }
    
    // Filter by subcategory
    if (subcategory) {
      result = result.filter((p) => p.subcategory === subcategory);
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((p) => 
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        (p.subcategory && p.subcategory.toLowerCase().includes(query))
      );
    }
    
    return result;
  }, [products, category, subcategory, searchQuery]);

  const handleCategoryChange = (cat: string, subcat?: string) => {
    if (cat === 'All') {
      setSearchParams({});
    } else if (subcat) {
      setSearchParams({ subcategory: subcat });
    } else {
      setSearchParams({ category: cat });
    }
    setMobileFiltersOpen(false);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSearchParams({});
  };

  const hasActiveFilters = category || subcategory || searchQuery;

  const CategoryFilters = () => (
    <div className="flex flex-col gap-0.5">
      {categories.map((cat) => {
        const Icon = categoryIcons[cat] || Package;
        return (
          <div key={cat}>
            <Button
              variant={(cat === 'All' && !category && !subcategory) || cat === category ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleCategoryChange(cat)}
              className="justify-start w-full gap-2"
            >
              <Icon className="h-4 w-4" />
              {cat}
            </Button>
            {/* Subcategories */}
            {cat !== 'All' && categoryStructure[cat as keyof typeof categoryStructure]?.length > 0 && (
              <div className="ml-4 flex flex-col gap-0.5 mt-0.5">
                {categoryStructure[cat as keyof typeof categoryStructure].map((subcat) => {
                  const SubIcon = subcategoryIcons[subcat] || Package;
                  return (
                    <Button
                      key={subcat}
                      variant={subcategory === subcat ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => handleCategoryChange(cat, subcat)}
                      className="justify-start text-sm h-8 gap-2"
                    >
                      <SubIcon className="h-3.5 w-3.5" />
                      {subcat}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <Layout>
      <div className="container py-6 md:py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 md:mb-8"
        >
          <h1 className="text-2xl md:text-4xl font-semibold tracking-tight mb-2">
            {category || 'All Products'}
          </h1>
          <p className="text-muted-foreground text-sm md:text-base">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
            {searchQuery && ` matching "${searchQuery}"`}
          </p>
        </motion.div>

        {/* Search and Filters Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search products..."
            className="flex-1 max-w-md"
          />
          
          {/* Mobile Filters Button */}
          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="sm:hidden">
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
                {category && <span className="ml-2 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">1</span>}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px]">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <p className="text-sm font-medium text-muted-foreground mb-3">Category</p>
                <CategoryFilters />
              </div>
            </SheetContent>
          </Sheet>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="hidden sm:flex">
              Clear filters
            </Button>
          )}
        </div>

        <div className="flex gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden md:block w-48 flex-shrink-0">
            <div className="sticky top-24">
              <p className="text-sm font-medium text-muted-foreground mb-3">Category</p>
              <CategoryFilters />
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {/* Desktop Category Pills */}
            <div className="hidden sm:flex md:hidden flex-wrap gap-2 mb-6">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={(cat === 'All' && !category) || cat === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleCategoryChange(cat)}
                  className="rounded-full"
                >
                  {cat}
                </Button>
              ))}
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredProducts.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Package className="h-6 w-6" />}
                title="No products found"
                message={
                  hasActiveFilters 
                    ? "Try adjusting your search or filters" 
                    : "Check back later for new products"
                }
                action={
                  hasActiveFilters && (
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      Clear all filters
                    </Button>
                  )
                }
              />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Products;
