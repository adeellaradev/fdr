import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toaster-provider';
import { useNavVisibility } from '@/hooks/use-nav-visibility';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { JSX, useEffect, useState } from 'react';

interface Product {
    id: number;
    product_id: number; // Shopify product ID
    title: string;
    description?: string;
    price?: number;
    image_url?: string;
    status?: string;
    inventory_quantity?: number;
    vendor?: string;
    product_type?: string;
    tags?: string;
    variants_count?: number;
}

interface Variant {
    variant_id: number;
    title: string;
    sku?: string;
    price: number;
    compare_at_price?: number;
    inventory_quantity: number;
    inventory_management?: string;
    inventory_policy?: string;
    weight?: number;
    weight_unit?: string;
}

interface InventoryData {
    product_id: number;
    title: string;
    vendor?: string;
    product_type?: string;
    variants: Variant[];
    total_inventory: number;
    local_product: Product;
}

interface Props {
    productId: string;
}

export default function ProductDetails({ productId }: Props): JSX.Element {
    const [product, setProduct] = useState<Product | null>(null);
    const [inventoryData, setInventoryData] = useState<InventoryData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [inventoryLoading, setInventoryLoading] = useState<boolean>(false);
    const [productImages, setProductImages] = useState<ImageData[]>([]);
    const [imagesLoading, setImagesLoading] = useState<boolean>(true);
    const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'variants'>('inventory');
    const [updating, setUpdating] = useState<boolean>(false);
    const { showToast } = useToast();

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Inventory',
            href: '/inventory',
        },
        {
            title: product?.title || 'Inventory Details',
            href: `/inventory/${productId}`,
        },
    ];

    const { canView } = useNavVisibility();

    const fetchProduct = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/products/${productId}`);
            const data: Product = await res.json();
            setProduct(data);
            setLoading(false);

            // Load images after product is loaded
            await fetchProductImages(data);
        } catch (err) {
            console.error('Error fetching product:', err);
            setLoading(false);
        }
    };

    const fetchProductImages = async (product: Product) => {
        try {
            setImagesLoading(true);
            const response = await fetch(`/api/products/${productId}/images`);

            if (response.ok) {
                const result = await response.json();
                const images: ImageData[] = [];

                // Add main product image first if it exists
                if (product.image_url) {
                    images.push({
                        id: 'main-image',
                        url: product.image_url,
                        alt: `${product.title} - Main Image`,
                    });
                }

                // Add other images if they exist and aren't duplicates
                if (result.success && result.images) {
                    const additionalImages = result.images
                        .filter((img: any) => img.src !== product.image_url) // Avoid duplicates
                        .map((img: any) => ({
                            id: img.id.toString(),
                            url: img.src,
                            alt: img.alt || `${product.title} - Image`,
                        }));

                    images.push(...additionalImages);
                }

                setProductImages(images);
            } else {
                // If API fails, still show main image if it exists
                if (product.image_url) {
                    setProductImages([
                        {
                            id: 'main-image',
                            url: product.image_url,
                            alt: `${product.title} - Main Image`,
                        },
                    ]);
                } else {
                    setProductImages([]);
                }
            }
        } catch (error) {
            console.error('Failed to fetch product images:', error);
            // Fallback to main image if API fails
            if (product.image_url) {
                setProductImages([
                    {
                        id: 'main-image',
                        url: product.image_url,
                        alt: `${product.title} - Main Image`,
                    },
                ]);
            } else {
                setProductImages([]);
            }
        } finally {
            setImagesLoading(false);
        }
    };

    const fetchInventory = () => {
        setInventoryLoading(true);
        fetch(`/api/products/${productId}/inventory`)
            .then((res) => res.json())
            .then((data: InventoryData) => {
                setInventoryData(data);
                setInventoryLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching inventory:', err);
                setInventoryLoading(false);
            });
    };

    const updateInventory = async (variantId: number, quantity: number) => {
        setUpdating(true);
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

            if (!csrfToken) {
                throw new Error('CSRF token not found. Please refresh the page.');
            }

            const response = await fetch(`/api/products/${productId}/inventory`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    variant_id: variantId,
                    quantity: quantity,
                }),
            });

            const result = await response.json();
            if (response.ok) {
                // alert('Inventory updated successfully!');
                showToast({
                    title: 'Inventory Synced',
                    description: 'Inventory synced successfully!',
                    variant: 'default',
                });
                fetchInventory(); // Refresh inventory data
                fetchProduct(); // Refresh product data
            } else {
                // alert(`Failed to update inventory: ${result.message}`);
                showToast({
                    title: 'Failed to update inventory',
                    description: result.message || 'An unknown error occurred.',
                    variant: 'destructive',
                });
            }
        } catch (error) {
            console.error('Error updating inventory:', error);
            // alert('An error occurred while updating inventory.');
            showToast({
                title: 'Update Error',
                description: 'An error occurred while updating inventory.',
                variant: 'destructive',
            });
        } finally {
            setUpdating(false);
        }
    };

    const updatePrice = async (variantId: number, price: number, compareAtPrice?: number) => {
        setUpdating(true);
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

            if (!csrfToken) {
                throw new Error('CSRF token not found. Please refresh the page.');
            }

            const response = await fetch(`/api/products/${productId}/price`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    variant_id: variantId,
                    price: price,
                    compare_at_price: compareAtPrice,
                }),
            });

            const result = await response.json();
            if (response.ok) {
                alert('Price updated successfully!');
                fetchInventory(); // Refresh inventory data
                fetchProduct(); // Refresh product data
            } else {
                alert(`Failed to update price: ${result.message}`);
            }
        } catch (error) {
            console.error('Error updating price:', error);
            alert('An error occurred while updating price.');
        } finally {
            setUpdating(false);
        }
    };

    useEffect(() => {
        fetchProduct();
    }, [productId]);

    useEffect(() => {
        if (activeTab === 'inventory') {
            fetchInventory();
        }
    }, [activeTab, productId]);

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Loading Product..." />
                <div className="p-6">
                    <div className="animate-pulse">
                        <div className="mb-4 h-8 w-1/4 rounded bg-gray-200"></div>
                        <div className="h-4 w-1/2 rounded bg-gray-200"></div>
                    </div>
                </div>
            </AppLayout>
        );
    }

    if (!product) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Product Not Found" />
                <div className="p-6">
                    <h1 className="text-2xl font-bold">Product Not Found</h1>
                    <Link href="/products">
                        <Button className="mt-4">Back to Products</Button>
                    </Link>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Product - ${product.title}`} />

            <div className="space-y-6 p-6">
                {/* Product Header */}
                <div className="flex items-start gap-6">
                    {/* Product Images Gallery */}
                    {imagesLoading ? (
                        <div className="flex h-32 w-32 flex-shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-gray-300">
                            <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-theme-primary"></div>
                        </div>
                    ) : productImages.length > 0 ? (
                        <div className="flex-shrink-0">
                            {/* Main image */}
                            <div className="mb-2 h-32 w-32">
                                <img
                                    src={productImages[0].url}
                                    alt={productImages[0].alt || product.title}
                                    className="h-full w-full rounded-lg border-2 border-theme-primary-opacity object-cover"
                                />
                                <div className="mt-1 text-center text-xs font-medium text-theme-primary">Main Image</div>
                            </div>

                            {/* Additional images */}
                            {productImages.length > 1 && (
                                <div className="mt-2 grid max-w-32 grid-cols-4 gap-1">
                                    {productImages.slice(1).map((image, index) => (
                                        <div key={image.id} className="aspect-square">
                                            <img
                                                src={image.url}
                                                alt={image.alt || `${product.title} - Image ${index + 2}`}
                                                className="h-full w-full rounded border border-gray-300 object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex h-32 w-32 flex-shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-100">
                            <div className="text-center">
                                <div className="text-xs text-gray-400">No Image</div>
                            </div>
                        </div>
                    )}
                    <div className="flex-1">
                        <div className="mb-2 flex items-start justify-between">
                            <h1 className="text-3xl font-bold">{product.title}</h1>
                            {canView('products.edit') && (
                                <Link href={`/products/${productId}/edit`}>
                                    <Button className="bg-theme-primary text-white hover:bg-theme-primary-opacity" variant="outline" size="sm">
                                        Edit Product
                                    </Button>
                                </Link>
                            )}
                        </div>
                        <p className="mb-4 text-gray-600">{product.description}</p>
                        <div className="mb-4 flex items-center gap-4">
                            <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>{product.status || 'unknown'}</Badge>
                            <span className="text-2xl font-bold">${product.price ?? 0}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="font-semibold">Vendor:</span> {product.vendor || 'N/A'}
                            </div>
                            <div>
                                <span className="font-semibold">Product Type:</span> {product.product_type || 'N/A'}
                            </div>
                        </div>
                        {product.tags && (
                            <div className="mt-2">
                                <span className="text-sm font-semibold">Tags:</span> {product.tags}
                            </div>
                        )}
                    </div>
                </div>

                <Separator />

                {/* Tabs */}
                <div className="space-y-6">
                    <div className="flex space-x-4 border-b">
                        <button
                            onClick={() => setActiveTab('inventory')}
                            className={`px-1 pb-2 ${activeTab === 'inventory' ? 'border-b-2 border-theme-primary text-theme-primary' : 'text-theme-secondary'}`}
                        >
                            🗃️ Inventory
                        </button>
                    </div>
                    Tab Content
                    {activeTab === 'inventory' && (
                        <div className="space-y-6">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Live Shopify Inventory</CardTitle>
                                    <Button
                                        className="bg-theme-secondary text-white hover:bg-theme-secondary-opacity"
                                        onClick={fetchInventory}
                                        disabled={inventoryLoading}
                                        size="sm"
                                    >
                                        {inventoryLoading ? 'Refreshing...' : 'Refresh'}
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    {inventoryLoading ? (
                                        <div className="animate-pulse space-y-4">
                                            <div className="h-4 w-3/4 rounded bg-gray-200"></div>
                                            <div className="h-4 w-1/2 rounded bg-gray-200"></div>
                                        </div>
                                    ) : inventoryData ? (
                                        <div className="space-y-6">
                                            <div className="grid grid-cols-3 gap-4 rounded-lg bg-gray-100 p-4 dark:bg-gray-800">
                                                <div>
                                                    <h4 className="text-sm font-semibold dark:text-white">Total Inventory</h4>
                                                    <p className="text-2xl font-bold text-theme-primary">{inventoryData.total_inventory}</p>
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-semibold dark:text-white">Variants</h4>
                                                    <p className="text-2xl font-bold text-theme-primary">{inventoryData.variants?.length || 0}</p>
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-semibold dark:text-white">Product Type</h4>
                                                    <p className="text-lg font-medium text-theme-primary">{inventoryData.product_type || 'N/A'}</p>
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="mb-4 font-semibold">Product Variants</h4>
                                                <div className="space-y-4">
                                                    {inventoryData.variants?.map((variant) => (
                                                        <VariantEditor
                                                            key={variant.variant_id}
                                                            variant={variant}
                                                            onUpdateInventory={updateInventory}
                                                            onUpdatePrice={updatePrice}
                                                            updating={updating}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="py-8 text-center text-gray-500">
                                            Could not load inventory data from Shopify. Please try refreshing.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

interface VariantEditorProps {
    variant: Variant;
    onUpdateInventory: (variantId: number, quantity: number) => Promise<void>;
    onUpdatePrice: (variantId: number, price: number, compareAtPrice?: number) => Promise<void>;
    updating: boolean;
}

function VariantEditor({ variant, onUpdateInventory, onUpdatePrice, updating }: VariantEditorProps) {
    const [inventoryQuantity, setInventoryQuantity] = useState(variant.inventory_quantity.toString());
    const [price, setPrice] = useState(variant.price.toString());
    const [compareAtPrice, setCompareAtPrice] = useState(variant.compare_at_price?.toString() || '');

    const handleInventoryUpdate = () => {
        const quantity = parseInt(inventoryQuantity);
        if (!isNaN(quantity) && quantity >= 0) {
            onUpdateInventory(variant.variant_id, quantity);
        }
    };

    const handlePriceUpdate = () => {
        const priceValue = parseFloat(price);
        const compareAtPriceValue = compareAtPrice ? parseFloat(compareAtPrice) : undefined;

        if (!isNaN(priceValue) && priceValue >= 0) {
            onUpdatePrice(variant.variant_id, priceValue, compareAtPriceValue);
        }
    };

    return (
        <div className="space-y-4 rounded-lg border p-4">
            <div className="flex items-center justify-between">
                <div>
                    <h5 className="font-semibold">{variant.title}</h5>
                    {variant.sku && <p className="text-sm text-gray-600">SKU: {variant.sku}</p>}
                </div>
                <Badge variant={variant.inventory_quantity > 0 ? 'default' : 'secondary'}>{variant.inventory_management || 'No tracking'}</Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* Inventory Section */}
                <div className="space-y-2">
                    <Label htmlFor={`inventory-${variant.variant_id}`}>Inventory Quantity</Label>
                    <div className="flex gap-2">
                        <Input
                            id={`inventory-${variant.variant_id}`}
                            type="number"
                            min="0"
                            value={inventoryQuantity}
                            onChange={(e) => setInventoryQuantity(e.target.value)}
                            className="flex-1"
                        />
                        <Button
                            onClick={handleInventoryUpdate}
                            className="h-9 bg-theme-secondary text-white hover:bg-theme-secondary-opacity"
                            disabled={updating || inventoryQuantity === variant.inventory_quantity.toString()}
                            size="sm"
                        >
                            Update
                        </Button>
                    </div>
                    <p className="text-xs text-gray-500">
                        Current: {variant.inventory_quantity} | Policy: {variant.inventory_policy}
                    </p>
                </div>

                {/* Price Section */}
                <div className="space-y-2">
                    <Label htmlFor={`price-${variant.variant_id}`}>Price</Label>
                    <div className="flex gap-2">
                        <Input
                            id={`price-${variant.variant_id}`}
                            type="number"
                            min="0"
                            step="0.01"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="flex-1"
                        />
                        <Button
                            onClick={handlePriceUpdate}
                            className="h-9 bg-theme-secondary text-white hover:bg-theme-secondary-opacity"
                            disabled={
                                updating || (price === variant.price.toString() && compareAtPrice === (variant.compare_at_price?.toString() || ''))
                            }
                            size="sm"
                        >
                            Update
                        </Button>
                    </div>
                    <p className="text-xs text-gray-500">Current: ${variant.price}</p>
                </div>

                {/* Compare At Price Section */}
                <div className="space-y-2">
                    <Label htmlFor={`compare-price-${variant.variant_id}`}>Compare At Price</Label>
                    <Input
                        id={`compare-price-${variant.variant_id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={compareAtPrice}
                        onChange={(e) => setCompareAtPrice(e.target.value)}
                        placeholder="Optional"
                    />
                    <p className="text-xs text-gray-500">{variant.compare_at_price ? `Current: $${variant.compare_at_price}` : 'Not set'}</p>
                </div>
            </div>

            {variant.weight && (
                <div className="text-sm text-gray-600">
                    Weight: {variant.weight} {variant.weight_unit}
                </div>
            )}
        </div>
    );
}

interface OrderDetailCardProps {
    order: Order;
}

function OrderDetailCard({ order }: OrderDetailCardProps) {
    const [expanded, setExpanded] = useState(false);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-lg">Order #{order.order_number}</CardTitle>
                        <p className="text-sm text-gray-600">
                            {order.name} • {order.email}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant={order.financial_status === 'paid' ? 'default' : 'secondary'}>{order.financial_status}</Badge>
                        <Badge variant={order.fulfillment_status === 'fulfilled' ? 'default' : 'secondary'}>
                            {order.fulfillment_status || 'unfulfilled'}
                        </Badge>
                        <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
                            {expanded ? 'Collapse' : 'Expand'}
                        </Button>
                    </div>
                </div>
            </CardHeader>

            {expanded && (
                <CardContent className="pt-0">
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h6 className="text-sm font-semibold">Order Total</h6>
                                <p className="text-lg font-bold">${order.total_price}</p>
                            </div>
                            <div>
                                <h6 className="text-sm font-semibold">Order Date</h6>
                                <p>{order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}</p>
                            </div>
                        </div>

                        {order.line_items && order.line_items.length > 0 && (
                            <div>
                                <h6 className="mb-2 text-sm font-semibold">Line Items</h6>
                                <div className="space-y-2">
                                    {order.line_items.map((item, index) => (
                                        <div key={index} className="flex items-center justify-between rounded bg-gray-50 p-2">
                                            <div>
                                                <span className="font-medium">{item.title}</span>
                                                <span className="ml-2 text-sm text-gray-500">x{item.quantity}</span>
                                            </div>
                                            <span className="font-medium">${parseFloat(item.price) * item.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                                View Full Order
                            </Button>
                            {order.financial_status !== 'paid' && (
                                <Button size="sm" variant="outline">
                                    Mark as Paid
                                </Button>
                            )}
                            {order.fulfillment_status !== 'fulfilled' && (
                                <Button size="sm" variant="outline">
                                    Fulfill Order
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            )}
        </Card>
    );
}
