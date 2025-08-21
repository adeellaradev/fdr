import React, { JSX, useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import LiveVariantManager from '@/components/live-variant-manager';
import { useNavVisibility } from '@/hooks/use-nav-visibility';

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

interface ImageData {
    id: string;
    url: string;
    alt?: string;
}

interface Order {
    id: number;
    order_number: string;
    name?: string;
    email?: string;
    financial_status?: string;
    fulfillment_status?: string;
    total_price?: number;
    created_at?: string;
    created_at_shopify?: string;
    line_items?: Array<{
        id: number;
        product_id: number;
        variant_id: number;
        title: string;
        quantity: number;
        price: string;
    }>;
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

interface Props {
    productId: string;
}

export default function ProductDetails({ productId }: Props): JSX.Element {
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [productImages, setProductImages] = useState<ImageData[]>([]);
    const [imagesLoading, setImagesLoading] = useState<boolean>(true);
    const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'variants'>('variants');

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Products',
            href: '/products',
        },
        {
            title: product?.title || 'Product Details',
            href: `/products/${productId}`,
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
            console.log('🔍 [ProductDetails] Fetching images for product ID:', productId);
            console.log('🔍 [ProductDetails] Product object:', product);
            const response = await fetch(`/api/products/${productId}/images`);
            console.log('🔍 [ProductDetails] Image API response status:', response.status);

            if (response.ok) {
                const result = await response.json();
                console.log('🔍 [ProductDetails] Image API full response:', result);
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
                    setProductImages([{
                        id: 'main-image',
                        url: product.image_url,
                        alt: `${product.title} - Main Image`,
                    }]);
                } else {
                    setProductImages([]);
                }
            }
        } catch (error) {
            console.error('Failed to fetch product images:', error);
            // Fallback to main image if API fails
            if (product.image_url) {
                setProductImages([{
                    id: 'main-image',
                    url: product.image_url,
                    alt: `${product.title} - Main Image`,
                }]);
            } else {
                setProductImages([]);
            }
        } finally {
            setImagesLoading(false);
        }
    };

    useEffect(() => {
        fetchProduct();
    }, [productId]);

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Loading Product..." />
                <div className="p-6">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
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

            <div className="p-6 space-y-6">
                {/* Product Header */}
                <div className="flex items-start gap-6">
                    {/* Product Images Gallery */}
                    {imagesLoading ? (
                        <div className="w-32 h-32 flex-shrink-0 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                        </div>
                    ) : productImages.length > 0 ? (
                        <div className="flex-shrink-0">
                            {/* Main image */}
                            <div className="w-32 h-32 mb-2">
                                <img
                                    src={productImages[0].url}
                                    alt={productImages[0].alt || product.title}
                                    className="w-full h-full object-cover rounded-lg border-2 border-blue-500"
                                />
                                <div className="text-xs text-center mt-1 text-blue-600 font-medium">Main Image</div>
                            </div>

                            {/* Additional images */}
                            {productImages.length > 1 && (
                                <div className="grid grid-cols-4 gap-1 mt-2 max-w-32">
                                    {productImages.slice(1).map((image, index) => (
                                        <div key={image.id} className="aspect-square">
                                            <img
                                                src={image.url}
                                                alt={image.alt || `${product.title} - Image ${index + 2}`}
                                                className="w-full h-full object-cover rounded border border-gray-300"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="w-32 h-32 flex-shrink-0 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
                            <div className="text-center">
                                <div className="text-gray-400 text-xs">No Image</div>
                            </div>
                        </div>
                    )}
                    <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                            <h1 className="text-3xl font-bold">{product.title}</h1>
                            {canView('products.edit') && (
                            <Link href={`/products/${productId}/edit`}>
                                <Button className="bg-theme-primary hover:bg-theme-primary-opacity text-white" variant="outline" size="sm">
                                    Edit Product
                                </Button>
                            </Link>
                                )}
                        </div>
                        <p className="text-gray-600 mb-4">{product.description}</p>
                        <div className="flex items-center gap-4 mb-4">
                            <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>
                                {product.status || 'unknown'}
                            </Badge>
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
                                <span className="font-semibold text-sm">Tags:</span> {product.tags}
                            </div>
                        )}
                    </div>
                </div>

                <Separator />

                {/* Tabs */}
                <div className="space-y-6">
                    <div className="flex space-x-4 border-b">
                        <button
                            onClick={() => setActiveTab('variants')}
                            className={`pb-2 px-1 ${
                                activeTab === 'variants'
                                    ? 'border-b-2 border-blue-500 text-blue-600'
                                    : 'text-gray-500'
                            }`}
                        >
                            📝 Variants
                        </button>
                    </div>

                    {activeTab === 'variants' && product?.product_id && (
                        <LiveVariantManager
                            key={`variants-${product.product_id}`}
                            productId={product.product_id}
                        />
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
        <div className="border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h5 className="font-semibold">{variant.title}</h5>
                    {variant.sku && <p className="text-sm text-gray-600">SKU: {variant.sku}</p>}
                </div>
                <Badge variant={variant.inventory_quantity > 0 ? 'default' : 'secondary'}>
                    {variant.inventory_management || 'No tracking'}
                </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                            disabled={updating || (price === variant.price.toString() && compareAtPrice === (variant.compare_at_price?.toString() || ''))}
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
                    <p className="text-xs text-gray-500">
                        {variant.compare_at_price ? `Current: $${variant.compare_at_price}` : 'Not set'}
                    </p>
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
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="text-lg">Order #{order.order_number}</CardTitle>
                        <p className="text-sm text-gray-600">
                            {order.name} • {order.email}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant={order.financial_status === 'paid' ? 'default' : 'secondary'}>
                            {order.financial_status}
                        </Badge>
                        <Badge variant={order.fulfillment_status === 'fulfilled' ? 'default' : 'secondary'}>
                            {order.fulfillment_status || 'unfulfilled'}
                        </Badge>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setExpanded(!expanded)}
                        >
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
                                <h6 className="font-semibold text-sm">Order Total</h6>
                                <p className="text-lg font-bold">${order.total_price}</p>
                            </div>
                            <div>
                                <h6 className="font-semibold text-sm">Order Date</h6>
                                <p>{order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}</p>
                            </div>
                        </div>

                        {order.line_items && order.line_items.length > 0 && (
                            <div>
                                <h6 className="font-semibold text-sm mb-2">Line Items</h6>
                                <div className="space-y-2">
                                    {order.line_items.map((item, index) => (
                                        <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                            <div>
                                                <span className="font-medium">{item.title}</span>
                                                <span className="text-sm text-gray-500 ml-2">x{item.quantity}</span>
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
