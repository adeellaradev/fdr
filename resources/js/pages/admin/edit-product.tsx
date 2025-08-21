import React, { JSX, FormEventHandler, useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm, router } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import ImageUpload, { type ImageData } from '@/components/image-upload';

interface Product {
    id: number;
    title: string;
    description?: string;
    price?: number;
    image_url?: string;
    status?: string;
    inventory_quantity?: number;
    vendor?: string;
    product_type?: string;
    tags?: string;
    product_id: number;
}

interface EditProductForm {
    title: string;
    body_html: string;
    vendor: string;
    product_type: string;
    price: string;
    tags: string;
    status: 'active' | 'draft' | 'archived';
    image_url: string;
    inventory_quantity: string;
    images: ImageData[];
}

interface Props {
    productId: string;
}

export default function EditProduct({ productId }: Props): JSX.Element {
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [imagesLoading, setImagesLoading] = useState<boolean>(true);

    const { data, setData, put, errors, processing, recentlySuccessful } = useForm<EditProductForm>({
        title: '',
        body_html: '',
        vendor: '',
        product_type: '',
        price: '',
        tags: '',
        status: 'draft',
        image_url: '',
        inventory_quantity: '0',
        images: [],
    });

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Products',
            href: '/products',
        },
        {
            title: product?.title || 'Loading...',
            href: `/products/${productId}`,
        },
        {
            title: 'Edit',
            href: `/products/${productId}/edit`,
        },
    ];

    const fetchProduct = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/products/${productId}`);
            const data: Product = await res.json();

            setProduct(data);
            // Populate form with existing data, preserving existing images
            setData(prevData => ({
                title: data.title || '',
                body_html: data.description || '',
                vendor: data.vendor || '',
                product_type: data.product_type || '',
                price: data.price?.toString() || '',
                tags: data.tags || '',
                status: (data.status as 'active' | 'draft' | 'archived') || 'draft',
                image_url: data.image_url || '',
                inventory_quantity: data.inventory_quantity?.toString() || '0',
                images: prevData.images || [], // Preserve existing images
            }));

            setLoading(false);

            // Fetch images after product data is loaded
            await fetchProductImages();

        } catch (err) {
            console.error('Error fetching product:', err);
            setLoading(false);
        }
    };

    const fetchProductImages = async () => {
        try {
            setImagesLoading(true);
            console.log('🔍 Fetching images for product ID:', productId);
            console.log('🔍 Product object:', product);
            const response = await fetch(`/api/products/${productId}/images`);
            console.log('🔍 Image API response status:', response.status);

            if (response.ok) {
                const result = await response.json();
                console.log('🔍 Image API full response:', result);

                if (result.success && result.images) {
                    console.log('🔍 Raw images from API:', result.images);
                    const images: ImageData[] = result.images.map((img: any) => ({
                        id: img.id.toString(),
                        url: img.src,
                        alt: img.alt || '',
                        isNew: false, // Mark as existing images
                    }));
                    console.log('🔍 Transformed images:', images);

                    // Include the main product image_url if it exists and isn't already in the images
                    if (product && product.image_url) {
                        console.log('🔍 Product image_url:', product.image_url);
                        const mainImageExists = images.some(img => img.url === product.image_url);
                        console.log('🔍 Main image already exists in images:', mainImageExists);
                        if (!mainImageExists) {
                            // Add main image as the first image
                            images.unshift({
                                id: 'main-image',
                                url: product.image_url,
                                alt: `${product.title} - Main Image`,
                                isNew: false,
                            });
                            console.log('🔍 Added main image, final images:', images);
                        }
                    }

                    console.log('🔍 Final images being set:', images);
                    setData('images', images);
                } else {
                    console.log('🔍 No images in API response, checking for main image');
                    // Still check for main image even if no other images
                    if (product && product.image_url) {
                        setData('images', [{
                            id: 'main-image',
                            url: product.image_url,
                            alt: `${product.title} - Main Image`,
                            isNew: false,
                        }]);
                    } else {
                        setData('images', []);
                    }
                }
            } else {
                // Handle error case - still show main image if available
                if (product && product.image_url) {
                    setData('images', [{
                        id: 'main-image',
                        url: product.image_url,
                        alt: `${product.title} - Main Image`,
                        isNew: false,
                    }]);
                } else {
                    setData('images', []);
                }
            }
        } catch (error) {
            console.error('Failed to fetch product images:', error);
            // Fallback to main image on error
            if (product && product.image_url) {
                setData('images', [{
                    id: 'main-image',
                    url: product.image_url,
                    alt: `${product.title} - Main Image`,
                    isNew: false,
                }]);
            } else {
                setData('images', []);
            }
        } finally {
            setImagesLoading(false);
        }
    };

    useEffect(() => {
        if (productId) {
            fetchProduct();
        }
    }, [productId]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!product) return;

        router.post(route('products.update', productId), {
            ...data,
            _method: 'PUT',
        }, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                // Refresh product data and images after successful update
                fetchProduct();
                fetchProductImages();
            },
        });
    };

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
                    <Button onClick={() => window.history.back()} className="mt-4">
                        Go Back
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Product - ${product.title}`} />

            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Edit Product</h1>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => window.history.back()}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>

                <Card className="p-6">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Basic Information */}
                            <div className="space-y-4">
                                <h2 className="text-lg font-semibold">Basic Information</h2>

                                <div>
                                    <Label htmlFor="title">Product Title *</Label>
                                    <Input
                                        id="title"
                                        type="text"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        className="mt-1"
                                        required
                                    />
                                    {errors.title && <div className="text-red-600 text-sm mt-1">{errors.title}</div>}
                                </div>

                                <div>
                                    <Label htmlFor="body_html">Description</Label>
                                    <textarea
                                        id="body_html"
                                        value={data.body_html}
                                        onChange={(e) => setData('body_html', e.target.value)}
                                        className="mt-1 w-full min-h-24 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
                                        rows={4}
                                    />
                                    {errors.body_html && <div className="text-red-600 text-sm mt-1">{errors.body_html}</div>}
                                </div>

                                <div>
                                    <Label htmlFor="vendor">Vendor</Label>
                                    <Input
                                        id="vendor"
                                        type="text"
                                        value={data.vendor}
                                        onChange={(e) => setData('vendor', e.target.value)}
                                        className="mt-1"
                                    />
                                    {errors.vendor && <div className="text-red-600 text-sm mt-1">{errors.vendor}</div>}
                                </div>

                                <div>
                                    <Label htmlFor="product_type">Product Type</Label>
                                    <Input
                                        id="product_type"
                                        type="text"
                                        value={data.product_type}
                                        onChange={(e) => setData('product_type', e.target.value)}
                                        className="mt-1"
                                    />
                                    {errors.product_type && <div className="text-red-600 text-sm mt-1">{errors.product_type}</div>}
                                </div>

                                <div>
                                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                                    <Input
                                        id="tags"
                                        type="text"
                                        value={data.tags}
                                        onChange={(e) => setData('tags', e.target.value)}
                                        className="mt-1"
                                        placeholder="tag1, tag2, tag3"
                                    />
                                    {errors.tags && <div className="text-red-600 text-sm mt-1">{errors.tags}</div>}
                                </div>
                            </div>

                            {/* Pricing and Inventory */}
                            <div className="space-y-4">
                                <h2 className="text-lg font-semibold">Pricing & Inventory</h2>

                                <div>
                                    <Label htmlFor="price">Price ($)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.price}
                                        onChange={(e) => setData('price', e.target.value)}
                                        className="mt-1"
                                    />
                                    {errors.price && <div className="text-red-600 text-sm mt-1">{errors.price}</div>}
                                </div>

                                <div>
                                    <Label htmlFor="inventory_quantity">Update Inventory Quantity</Label>
                                    <Input
                                        id="inventory_quantity"
                                        type="number"
                                        min="0"
                                        value={data.inventory_quantity}
                                        onChange={(e) => setData('inventory_quantity', e.target.value)}
                                        className="mt-1"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        This will update the inventory level in Shopify. Set to 0 to disable inventory tracking.
                                    </p>
                                    {errors.inventory_quantity && <div className="text-red-600 text-sm mt-1">{errors.inventory_quantity}</div>}
                                </div>

                                <div>
                                    <Label htmlFor="status">Status</Label>
                                    <select
                                        id="status"
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value as 'active' | 'draft' | 'archived')}
                                        className="mt-1 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="active">Active</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                    {errors.status && <div className="text-red-600 text-sm mt-1">{errors.status}</div>}
                                </div>

                                <div className="col-span-2">
                                    {imagesLoading ? (
                                        <div className="space-y-4">
                                            <label className="text-base font-medium">Product Images</label>
                                            <div className="text-center py-8">
                                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                                <p className="text-sm text-gray-500 mt-2">Loading existing images...</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <ImageUpload
                                            images={data.images}
                                            onImagesChange={(images) => setData('images', images)}
                                            maxImages={10}
                                            label="Product Images"
                                        />
                                    )}
                                    {errors.images && <div className="text-red-600 text-sm mt-1">{errors.images}</div>}
                                </div>
                            </div>
                        </div>

                        {/* Product Info */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Product Information</h3>
                            <div className="text-sm text-gray-600 space-y-1">
                                <p><strong>Shopify Product ID:</strong> {product.product_id}</p>
                                <p><strong>Local ID:</strong> {product.id}</p>
                                <p><strong>Current Status:</strong> <span className="capitalize">{product.status}</span></p>
                            </div>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex items-center justify-between pt-6 border-t">
                            <div className="flex items-center space-x-4">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                    {processing ? 'Updating...' : 'Update Product'}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.history.back()}
                                >
                                    Cancel
                                </Button>
                            </div>

                            {recentlySuccessful && (
                                <div className="text-green-600 text-sm">
                                    Product updated successfully!
                                </div>
                            )}
                        </div>
                    </form>
                </Card>
            </div>
        </AppLayout>
    );
}
