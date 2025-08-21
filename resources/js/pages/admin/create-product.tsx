import React, { JSX, FormEventHandler, useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm, usePage } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import VariantManager, { type ProductVariant, type ProductOption } from '@/components/variant-manager';
import ImageUpload, { type ImageData } from '@/components/image-upload';
import { ShoppingBag } from 'lucide-react';

interface CreateProductForm {
    title: string;
    body_html: string;
    vendor: string;
    product_type: string;
    price: string;
    tags: string;
    status: 'active' | 'draft' | 'archived';
    store_id: string;
    image_url: string;
    inventory_quantity: string;
    variants: ProductVariant[];
    options: ProductOption[];
    images: ImageData[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Products',
        href: '/products',
        icon: ShoppingBag,
    },
    {
        title: 'Create Product',
        href: '/products/create',
    },
];

export default function CreateProduct(): JSX.Element {
    const [useVariants, setUseVariants] = useState(false);
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(false);

    const { data, setData, post, errors, processing, recentlySuccessful } = useForm<CreateProductForm>({
        title: '',
        body_html: '',
        vendor: '',
        product_type: '',
        price: '',
        tags: '',
        status: 'draft',
        store_id: null,
        image_url: '',
        inventory_quantity: '0',
        variants: [{
            id: 'default',
            title: 'Default Title',
            price: '0.00',
            inventoryQuantity: '0',
            isNew: true
        }],
        options: [],
        images: [],
    });

    const fetchStores = () => {
        setLoading(true);
        fetch('/api/company/stores')
            .then((res) => res.json())
            .then((data) => {
                setStores(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching stores:', err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchStores()
    }, []);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('products.store'), {
            preserveScroll: true,
            onSuccess: () => {
                // Reset form after successful creation
                setData({
                    title: '',
                    body_html: '',
                    vendor: '',
                    product_type: '',
                    price: '',
                    tags: '',
                    status: 'draft',
                    store_id: null,
                    image_url: '',
                    inventory_quantity: '0',
                });
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Product" />

            <div className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Create New Product</h1>
                </div>

                <Card className="p-6">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
                                    {errors.title && <div className="mt-1 text-sm text-red-600">{errors.title}</div>}
                                </div>

                                <div>
                                    <Label htmlFor="body_html">Description</Label>
                                    <textarea
                                        id="body_html"
                                        value={data.body_html}
                                        onChange={(e) => setData('body_html', e.target.value)}
                                        className="mt-1 min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                        rows={4}
                                    />
                                    {errors.body_html && <div className="mt-1 text-sm text-red-600">{errors.body_html}</div>}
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
                                    {errors.vendor && <div className="mt-1 text-sm text-red-600">{errors.vendor}</div>}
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
                                    {errors.product_type && <div className="mt-1 text-sm text-red-600">{errors.product_type}</div>}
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
                                    {errors.tags && <div className="mt-1 text-sm text-red-600">{errors.tags}</div>}
                                </div>
                            </div>

                            {/* Pricing and Inventory */}
                            <div className="space-y-4">
                                <h2 className="text-lg font-semibold">Pricing & Inventory</h2>

                                <div className="flex items-center space-x-4 rounded-lg border p-4">
                                    <div className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            id="single-variant"
                                            name="variant-type"
                                            checked={!useVariants}
                                            onChange={() => {
                                                setUseVariants(false);
                                                setData('variants', [
                                                    {
                                                        id: 'default',
                                                        title: 'Default Title',
                                                        price: data.price || '0.00',
                                                        inventoryQuantity: data.inventory_quantity || '0',
                                                        isNew: true,
                                                    },
                                                ]);
                                                setData('options', []);
                                            }}
                                            className="h-4 w-4 accent-theme-primary"
                                        />
                                        <Label htmlFor="single-variant" className="cursor-pointer">
                                            Single Product
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            id="multiple-variants"
                                            name="variant-type"
                                            checked={useVariants}
                                            onChange={() => setUseVariants(true)}
                                            className="h-4 w-4 accent-theme-primary"
                                        />
                                        <Label htmlFor="multiple-variants" className="cursor-pointer">
                                            Product with Variants
                                        </Label>
                                    </div>
                                </div>

                                {!useVariants ? (
                                    <>
                                        <div>
                                            <Label htmlFor="price">Price ($)</Label>
                                            <Input
                                                id="price"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.price}
                                                onChange={(e) => {
                                                    setData('price', e.target.value);
                                                    // Update default variant price
                                                    const updatedVariants = [...data.variants];
                                                    if (updatedVariants[0]) {
                                                        updatedVariants[0].price = e.target.value;
                                                        setData('variants', updatedVariants);
                                                    }
                                                }}
                                                className="mt-1"
                                            />
                                            {errors.price && <div className="mt-1 text-sm text-red-600">{errors.price}</div>}
                                        </div>

                                        <div>
                                            <Label htmlFor="inventory_quantity">Initial Inventory Quantity</Label>
                                            <Input
                                                id="inventory_quantity"
                                                type="number"
                                                min="0"
                                                value={data.inventory_quantity}
                                                onChange={(e) => {
                                                    setData('inventory_quantity', e.target.value);
                                                    // Update default variant inventory
                                                    const updatedVariants = [...data.variants];
                                                    if (updatedVariants[0]) {
                                                        updatedVariants[0].inventoryQuantity = e.target.value;
                                                        setData('variants', updatedVariants);
                                                    }
                                                }}
                                                className="mt-1"
                                            />
                                            <p className="mt-1 text-xs text-gray-500">
                                                Set to 0 to disable inventory tracking. Values &gt; 0 will enable Shopify inventory tracking.
                                            </p>
                                            {errors.inventory_quantity && (
                                                <div className="mt-1 text-sm text-red-600">{errors.inventory_quantity}</div>
                                            )}
                                        </div>
                                    </>
                                ) : null}

                                <div>
                                    <Label htmlFor="status">Status</Label>
                                    <select
                                        id="status"
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value as 'active' | 'draft' | 'archived')}
                                        className="mt-1 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="active">Active</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                    {errors.status && <div className="mt-1 text-sm text-red-600">{errors.status}</div>}
                                </div>

                                <div>
                                    <Label htmlFor="status">Store</Label>
                                    <select
                                        id="status"
                                        value={data.store_id}
                                        onChange={(e) => setData('store_id', e.target.value)}
                                        className="mt-1 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        {stores.length > 0 && (
                                            <>
                                                <option value="">Select Store</option>
                                                {stores.map((store) => (
                                                    <option key={store.id} value={store.id}>
                                                        {store.name || store.shop_url}
                                                    </option>
                                                ))}
                                            </>
                                        )}
                                    </select>
                                    {errors.store_id && <div className="mt-1 text-sm text-red-600">{errors.store_id}</div>}
                                </div>

                                <div className="col-span-2">
                                    <ImageUpload
                                        images={data.images}
                                        onImagesChange={(images) => setData('images', images)}
                                        maxImages={10}
                                        label="Product Images"
                                    />
                                    {errors.images && <div className="mt-1 text-sm text-red-600">{errors.images}</div>}
                                </div>
                            </div>
                        </div>

                        {/* Variants Section */}
                        {useVariants && (
                            <div className="col-span-full">
                                <VariantManager
                                    variants={data.variants}
                                    options={data.options}
                                    onVariantsChange={(variants) => setData('variants', variants)}
                                    onOptionsChange={(options) => setData('options', options)}
                                />
                            </div>
                        )}

                        {/* Submit Buttons */}
                        <div className="flex items-center justify-between border-t pt-6">
                            <div className="flex items-center space-x-4">
                                <Button type="submit" disabled={processing} className="bg-theme-primary text-white hover:bg-theme-primary-opacity">
                                    {processing ? 'Creating...' : 'Create Product'}
                                </Button>

                                <Button type="button" variant="outline" onClick={() => window.history.back()}>
                                    Cancel
                                </Button>
                            </div>

                            {recentlySuccessful && <div className="text-sm text-green-600">Product created successfully!</div>}
                        </div>
                    </form>
                </Card>
            </div>
        </AppLayout>
    );
}
