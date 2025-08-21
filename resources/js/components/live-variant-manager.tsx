import React, { useState, useEffect, JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Trash2, Plus, Copy, Save, X, Edit3 } from 'lucide-react';
import ImageUpload, { type ImageData } from '@/components/image-upload';

export interface LiveProductVariant {
    id: string | number;
    title?: string;
    price: string | number;
    compare_at_price?: string | number;
    sku?: string;
    inventory_quantity: string | number;
    weight?: string | number;
    barcode?: string;
    option1?: string;
    option2?: string;
    option3?: string;
    isEditing?: boolean;
    isNew?: boolean;
    isSaving?: boolean;
    images?: ImageData[];
}

export interface LiveProductOption {
    id?: number;
    name: string;
    values: string[];
}

interface LiveVariantManagerProps {
    productId: string | number;
}

export default function LiveVariantManager({
    productId
}: LiveVariantManagerProps): JSX.Element {
    const [variants, setVariants] = useState<LiveProductVariant[]>([]);
    const [options, setOptions] = useState<LiveProductOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'options' | 'variants'>('variants');
    const [error, setError] = useState<string | null>(null);
    const [generateVariants, setGenerateVariants] = useState(false);
    const [saving, setSaving] = useState(false);

    // Fetch variants and options from API
    const fetchData = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/products/${productId}/variants`);
            if (!response.ok) {
                throw new Error('Failed to fetch variants');
            }

            const data = await response.json();

            // Transform Shopify variants to our format
            const transformedVariants = data.variants.map((variant: any) => {
                // Extract variant image if it exists (single image only)
                let variantImages: ImageData[] = [];
                if (variant.image_id && data.product && data.product.images) {
                    // Find the image that matches this variant's image_id
                    const matchingImage = data.product.images.find((img: any) => img.id === variant.image_id);
                    if (matchingImage) {
                        variantImages.push({
                            id: matchingImage.id.toString(),
                            url: matchingImage.src,
                            alt: matchingImage.alt || '',
                            isNew: false
                        });
                    }
                }

                return {
                    id: variant.id,
                    title: variant.title || 'Default Title',
                    price: variant.price,
                    compare_at_price: variant.compare_at_price || '',
                    sku: variant.sku || '',
                    inventory_quantity: variant.inventory_quantity,
                    weight: variant.weight || '',
                    barcode: variant.barcode || '',
                    option1: variant.option1 || '',
                    option2: variant.option2 || '',
                    option3: variant.option3 || '',
                    isEditing: false,
                    isNew: false,
                    images: variantImages
                };
            });

            setVariants(transformedVariants);
            setOptions(data.options || []);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (productId) {
            fetchData();
        }
    }, [productId]);

    // Helper function to get CSRF token
    const getCsrfToken = () => {
        return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    };

    // Add new variant
    const addVariant = () => {
        // Generate a unique title by checking existing variants
        const getUniqueTitle = () => {
            const baseName = 'New Variant';
            const existingTitles = variants.map(v => v.title?.toLowerCase()).filter(Boolean);

            if (!existingTitles.includes(baseName.toLowerCase())) {
                return baseName;
            }

            let counter = 1;
            let uniqueTitle = `${baseName} ${counter}`;

            while (existingTitles.includes(uniqueTitle.toLowerCase())) {
                counter++;
                uniqueTitle = `${baseName} ${counter}`;
            }

            return uniqueTitle;
        };

        const newVariant: LiveProductVariant = {
            id: `temp-${Date.now()}`,
            title: options.length > 0 ? 'New Variant' : getUniqueTitle(),
            price: '0.00',
            compare_at_price: '',
            sku: '',
            inventory_quantity: 0,
            weight: '',
            barcode: '',
            option1: '',
            option2: '',
            option3: '',
            isEditing: true,
            isNew: true,
            images: []
        };

        const updatedVariants = [...variants, newVariant];
        setVariants(updatedVariants);
    };

    // Save variant (create or update)
    const saveVariant = async (index: number) => {
        const variant = variants[index];
        if (!variant) return;

        // Validate that required option values are selected if options exist
        if (options.length > 0) {
            const missingOptions = [];
            for (let i = 0; i < options.length; i++) {
                const optionValue = variant[`option${i + 1}` as keyof LiveProductVariant];
                if (!optionValue || optionValue.toString().trim() === '') {
                    missingOptions.push(options[i].name);
                }
            }

            if (missingOptions.length > 0) {
                setError(`Please select values for: ${missingOptions.join(', ')}`);
                return;
            }
        }

        setVariants(prev => prev.map((v, i) =>
            i === index ? { ...v, isSaving: true } : v
        ));

        try {
            const payload = {
                title: variant.title,
                price: parseFloat(variant.price.toString()),
                compare_at_price: variant.compare_at_price ? parseFloat(variant.compare_at_price.toString()) : null,
                sku: variant.sku,
                inventory_quantity: parseInt(variant.inventory_quantity.toString()),
                weight: variant.weight ? parseFloat(variant.weight.toString()) : null,
                barcode: variant.barcode,
                option1: variant.option1,
                option2: variant.option2,
                option3: variant.option3
            };

            let response;
            if (variant.isNew) {
                // Create new variant
                response = await fetch(`/api/products/${productId}/variants`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify(payload)
                });
            } else {
                // Update existing variant
                response = await fetch(`/api/products/${productId}/variants/${variant.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify(payload)
                });
            }

            if (!response.ok) {
                const errorData = await response.json();
                let errorMessage = errorData.message || 'Failed to save variant';

                // Handle specific Shopify errors
                if (errorData.errors) {
                    if (errorData.errors.base && errorData.errors.base.length > 0) {
                        const baseError = errorData.errors.base[0];
                        if (baseError.includes('already exists')) {
                            errorMessage = `A variant with this title already exists. Please use a different title.`;
                        } else {
                            errorMessage = baseError;
                        }
                    } else {
                        // Handle field-specific errors
                        const fieldErrors = Object.entries(errorData.errors)
                            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
                            .join('; ');
                        errorMessage = fieldErrors;
                    }
                }

                throw new Error(errorMessage);
            }

            const result = await response.json();

            // Handle single image upload/deletion
            if (variant.images && variant.images.length > 0) {
                const newImages = variant.images.filter(img => img.isNew || !img.id);
                const imagesToDelete = variant.images.filter(img => img.isDeleted && img.id);

                // Delete old images
                for (const imageToDelete of imagesToDelete) {
                    try {
                        const deleteResponse = await fetch(`/api/products/${productId}/images/${imageToDelete.id}`, {
                            method: 'DELETE',
                            headers: {
                                'X-CSRF-TOKEN': getCsrfToken(),
                                'Accept': 'application/json',
                            }
                        });

                        if (!deleteResponse.ok) {
                            console.warn('Failed to delete variant image:', await deleteResponse.text());
                        }
                    } catch (deleteError) {
                        console.warn('Failed to delete variant image:', deleteError);
                    }
                }

                // Upload new images
                if (newImages.length > 0) {
                    try {
                        const formData = new FormData();

                        newImages.forEach((image, imgIndex) => {
                            if (image.file) {
                                formData.append(`images[${imgIndex}]`, image.file);
                            } else if (image.url && !image.file) {
                                formData.append(`image_urls[${imgIndex}]`, image.url);
                            }
                            formData.append(`alt[${imgIndex}]`, image.alt || '');
                        });

                        const imageResponse = await fetch(`/api/products/${productId}/variants/${result.variant.id}/images`, {
                            method: 'POST',
                            headers: {
                                'X-CSRF-TOKEN': getCsrfToken(),
                                'Accept': 'application/json',
                            },
                            body: formData
                        });

                        if (!imageResponse.ok) {
                            console.warn('Failed to upload variant images:', await imageResponse.text());
                        }
                    } catch (imageError) {
                        console.warn('Failed to upload variant images:', imageError);
                    }
                }
            }



            // Update the variant with returned data
            const updatedVariants = variants.map((v, i) =>
                i === index ? {
                    ...v,
                    id: result.variant.id,
                    title: result.variant.title,
                    price: result.variant.price,
                    compare_at_price: result.variant.compare_at_price || '',
                    sku: result.variant.sku || '',
                    inventory_quantity: result.variant.inventory_quantity,
                    weight: result.variant.weight || '',
                    barcode: result.variant.barcode || '',
                    option1: result.variant.option1 || '',
                    option2: result.variant.option2 || '',
                    option3: result.variant.option3 || '',
                    isEditing: false,
                    isNew: false,
                    isSaving: false,
                    images: [] // Reset images after successful save
                } : v
            );

            setVariants(updatedVariants);

            // Auto-refresh data to reflect updated inventory
            await fetchData();

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save variant');

            // Remove saving state
            setVariants(prev => prev.map((v, i) =>
                i === index ? { ...v, isSaving: false } : v
            ));
        }
    };

    // Delete variant
    const deleteVariant = async (index: number) => {
        const variant = variants[index];
        if (!variant) return;

        if (!confirm('Are you sure you want to delete this variant?')) {
            return;
        }

        if (variant.isNew) {
            // Just remove from local state
            const updatedVariants = variants.filter((_, i) => i !== index);
            setVariants(updatedVariants);
            return;
        }

        try {
            const response = await fetch(`/api/products/${productId}/variants/${variant.id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Accept': 'application/json',
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to delete variant');
            }

            const updatedVariants = variants.filter((_, i) => i !== index);
            setVariants(updatedVariants);

            // Auto-refresh data to reflect updated inventory
            await fetchData();

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete variant');
        }
    };

    // Toggle edit mode
    const toggleEdit = (index: number) => {
        setVariants(prev => prev.map((v, i) =>
            i === index ? { ...v, isEditing: !v.isEditing } : v
        ));
    };

    // Cancel edit
    const cancelEdit = (index: number) => {
        const variant = variants[index];
        if (variant.isNew) {
            // Remove new unsaved variant
            const updatedVariants = variants.filter((_, i) => i !== index);
            setVariants(updatedVariants);
        } else {
            // Just toggle edit mode off
            toggleEdit(index);
        }
    };

    // Helper function to generate variant title from options
    const generateVariantTitle = (variant: LiveProductVariant) => {
        const optionValues = [variant.option1, variant.option2, variant.option3]
            .filter(Boolean)
            .filter(val => val.trim() !== '');

        if (optionValues.length > 0) {
            return optionValues.join(' / ');
        }

        return variant.title || 'New Variant';
    };

    // Update variant field
    const updateVariantField = (index: number, field: keyof LiveProductVariant, value: string | number) => {
        setVariants(prev => prev.map((v, i) => {
            if (i === index) {
                const updatedVariant = { ...v, [field]: value };

                // Auto-generate title if option field changed and options exist
                if (field.startsWith('option') && options.length > 0) {
                    updatedVariant.title = generateVariantTitle(updatedVariant);
                }

                return updatedVariant;
            }
            return v;
        }));
    };

    // Options management functions
    const addOption = () => {
        if (options.length >= 3) return; // Shopify limit

        const newOptions = [...options, { name: '', values: [''] }];
        setOptions(newOptions);
    };

    const updateOption = (index: number, field: 'name', value: string) => {
        const newOptions = [...options];
        newOptions[index][field] = value;
        setOptions(newOptions);
    };

    const addOptionValue = (optionIndex: number) => {
        const newOptions = [...options];
        newOptions[optionIndex].values.push('');
        setOptions(newOptions);
    };

    const updateOptionValue = (optionIndex: number, valueIndex: number, value: string) => {
        const newOptions = [...options];
        newOptions[optionIndex].values[valueIndex] = value;
        setOptions(newOptions);
    };

    const removeOptionValue = (optionIndex: number, valueIndex: number) => {
        const newOptions = [...options];
        if (newOptions[optionIndex].values.length > 1) {
            newOptions[optionIndex].values.splice(valueIndex, 1);
            setOptions(newOptions);
        }
    };

    const removeOption = (index: number) => {
        const newOptions = options.filter((_, i) => i !== index);
        setOptions(newOptions);
    };

    const saveOptions = async () => {
        try {
            setError(null);
            setSaving(true);

            // Filter out empty options and values
            const validOptions = options
                .filter(option => option.name.trim() !== '')
                .map(option => ({
                    name: option.name.trim(),
                    values: option.values.filter(value => value.trim() !== '').map(value => value.trim())
                }))
                .filter(option => option.values.length > 0);

            if (validOptions.length === 0) {
                setError('Please add at least one option with values');
                return;
            }

            console.log('Saving options:', {
                productId,
                validOptions,
                generateVariants
            });

            const response = await fetch(`/api/products/${productId}/options`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    options: validOptions,
                    generate_variants: generateVariants
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Options save failed:', errorData);
                throw new Error(errorData.message || 'Failed to save options');
            }

            const result = await response.json();
            console.log('Options save result:', result);
            setOptions(result.options || []);

            // Show success message with variant creation info
            if (result.created_variants && result.created_variants.length > 0) {
                setError(`✅ Options saved and ${result.created_variants.length} new variants created!`);
            } else {
                setError('✅ Options saved successfully!');
            }

            // Auto-refresh data to reflect changes
            await fetchData();

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save options');
        } finally {
            setSaving(false);
        }
    };

    const cleanupOptions = async () => {
        try {
            setError(null);
            setSaving(true);

            const response = await fetch(`/api/products/${productId}/options/cleanup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Accept': 'application/json',
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to cleanup options');
            }

            const result = await response.json();
            setOptions(result.options || []);

            setError('✅ Unused option values cleaned up successfully!');

            // Auto-refresh data to reflect changes
            await fetchData();

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to cleanup options');
        } finally {
            setSaving(false);
        }
    };

    // Remove variant and its option values from product options
    const removeVariantFromOptions = async (index: number) => {
        const variant = variants[index];
        if (!variant) return;

        if (!confirm('This will delete the variant AND remove its option values from the product options. Are you sure?')) {
            return;
        }

        try {
            // First delete the variant
            await deleteVariant(index);

            // Then cleanup unused option values
            await cleanupOptions();

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to remove variant from options');
        }
    };

    // Duplicate variant
    const duplicateVariant = (index: number) => {
        const variantToDuplicate = { ...variants[index] };

        // Generate unique title for duplicated variant
        const generateUniqueTitle = (originalTitle: string) => {
            const existingTitles = variants.map(v => v.title?.toLowerCase()).filter(Boolean);

            let baseName = `${originalTitle} (Copy)`;
            if (!existingTitles.includes(baseName.toLowerCase())) {
                return baseName;
            }

            let counter = 1;
            let uniqueTitle = `${originalTitle} (Copy ${counter})`;

            while (existingTitles.includes(uniqueTitle.toLowerCase())) {
                counter++;
                uniqueTitle = `${originalTitle} (Copy ${counter})`;
            }

            return uniqueTitle;
        };

        const newVariant: LiveProductVariant = {
            ...variantToDuplicate,
            id: `temp-${Date.now()}`,
            title: generateUniqueTitle(variantToDuplicate.title || 'Variant'),
            isEditing: true,
            isNew: true,
            isSaving: false
        };

        const updatedVariants = [...variants];
        updatedVariants.splice(index + 1, 0, newVariant);
        setVariants(updatedVariants);
    };

    if (loading) {
        return (
            <Card className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                </div>
            </Card>
        );
    }

    return (
        <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Variant Management</h3>
                <div className="flex space-x-2">
                    <Button
                        type="button"
                        variant={activeTab === 'variants' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab('variants')}
                    >
                        Variants ({variants.length})
                    </Button>
                    <Button
                        type="button"
                        variant={activeTab === 'options' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab('options')}
                    >
                        Options
                    </Button>
                </div>
            </div>

            {error && (
                <div className={`mb-4 p-3 border rounded-md ${
                    error.startsWith('✅')
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                }`}>
                    <p className={`text-sm ${
                        error.startsWith('✅')
                            ? 'text-green-800'
                            : 'text-red-800'
                    }`}>
                        {error}
                    </p>
                    <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={() => setError(null)}
                    >
                        Dismiss
                    </Button>
                </div>
            )}

            {activeTab === 'variants' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                            Manage product variants. Changes are synced with Shopify in real-time.
                        </p>
                        <Button
                            type="button"
                            onClick={addVariant}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Variant
                        </Button>
                    </div>

                    {variants.map((variant, index) => (
                        <div key={variant.id} className="border rounded-lg p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-medium">
                                    {variant.isNew ? 'New Variant' : `Variant ${index + 1}`}
                                    {variant.isSaving && <span className="ml-2 text-blue-600 text-sm">Saving...</span>}
                                </h4>
                                <div className="flex gap-2">
                                    {variant.isEditing ? (
                                        <>
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() => saveVariant(index)}
                                                disabled={variant.isSaving}
                                                className="bg-green-600 hover:bg-green-700 text-white"
                                            >
                                                <Save className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => cancelEdit(index)}
                                                disabled={variant.isSaving}
                                            >
                                                <X className="w-4 h-4" />
                                            </Button>
                                        </>
                                    ) : (
                                        <>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => toggleEdit(index)}
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => duplicateVariant(index)}
                                            >
                                                <Copy className="w-4 h-4" />
                                            </Button>
                                        </>
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => deleteVariant(index)}
                                        disabled={variant.isSaving}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>

                                    {/* Remove from Options button - for variants with option values */}
                                    {!variant.isEditing && (variant.option1 || variant.option2 || variant.option3) && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => removeVariantFromOptions(index)}
                                            disabled={variant.isSaving}
                                            className="border-orange-300 text-orange-700 hover:bg-orange-50"
                                            title="Remove this variant and its option values from the product options"
                                        >
                                            Remove from Options
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {/* Option Fields - Show first if options exist */}
                                {options.length > 0 && options.map((option, optionIndex) => (
                                    <div key={`option-${optionIndex}`}>
                                        <Label htmlFor={`variant-option${optionIndex + 1}-${index}`}>
                                            {option.name}
                                        </Label>
                                        {variant.isEditing ? (
                                            <select
                                                id={`variant-option${optionIndex + 1}-${index}`}
                                                value={variant[`option${optionIndex + 1}` as keyof LiveProductVariant] || ''}
                                                onChange={(e) => updateVariantField(index, `option${optionIndex + 1}` as keyof LiveProductVariant, e.target.value)}
                                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select {option.name}</option>
                                                {option.values.map((value, valueIndex) => (
                                                    <option key={valueIndex} value={value}>
                                                        {value}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="mt-1 text-sm">
                                                {variant[`option${optionIndex + 1}` as keyof LiveProductVariant] || 'N/A'}
                                            </p>
                                        )}
                                    </div>
                                ))}

                                <div>
                                    <Label htmlFor={`variant-title-${index}`}>Title</Label>
                                    {variant.isEditing ? (
                                        <div>
                                            <Input
                                                id={`variant-title-${index}`}
                                                value={variant.title || ''}
                                                onChange={(e) => updateVariantField(index, 'title', e.target.value)}
                                                className="mt-1"
                                                placeholder="Enter unique variant title"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">
                                                {options.length > 0 ? 'Auto-generated from options or enter custom' : 'Must be unique for this product'}
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="mt-1 text-sm">{variant.title || 'N/A'}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor={`variant-price-${index}`}>Price ($)</Label>
                                    {variant.isEditing ? (
                                        <Input
                                            id={`variant-price-${index}`}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={variant.price}
                                            onChange={(e) => updateVariantField(index, 'price', e.target.value)}
                                            className="mt-1"
                                        />
                                    ) : (
                                        <p className="mt-1 text-sm">${variant.price}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor={`variant-sku-${index}`}>SKU</Label>
                                    {variant.isEditing ? (
                                        <Input
                                            id={`variant-sku-${index}`}
                                            value={variant.sku || ''}
                                            onChange={(e) => updateVariantField(index, 'sku', e.target.value)}
                                            className="mt-1"
                                        />
                                    ) : (
                                        <p className="mt-1 text-sm">{variant.sku || 'N/A'}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor={`variant-inventory-${index}`}>Inventory</Label>
                                    {variant.isEditing ? (
                                        <Input
                                            id={`variant-inventory-${index}`}
                                            type="number"
                                            min="0"
                                            value={variant.inventory_quantity}
                                            onChange={(e) => updateVariantField(index, 'inventory_quantity', e.target.value)}
                                            className="mt-1"
                                        />
                                    ) : (
                                        <p className="mt-1 text-sm">{variant.inventory_quantity}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor={`variant-compare-price-${index}`}>Compare At Price ($)</Label>
                                    {variant.isEditing ? (
                                        <Input
                                            id={`variant-compare-price-${index}`}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={variant.compare_at_price || ''}
                                            onChange={(e) => updateVariantField(index, 'compare_at_price', e.target.value)}
                                            className="mt-1"
                                        />
                                    ) : (
                                        <p className="mt-1 text-sm">{variant.compare_at_price ? `$${variant.compare_at_price}` : 'N/A'}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor={`variant-weight-${index}`}>Weight (kg)</Label>
                                    {variant.isEditing ? (
                                        <Input
                                            id={`variant-weight-${index}`}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={variant.weight || ''}
                                            onChange={(e) => updateVariantField(index, 'weight', e.target.value)}
                                            className="mt-1"
                                        />
                                    ) : (
                                        <p className="mt-1 text-sm">{variant.weight ? `${variant.weight} kg` : 'N/A'}</p>
                                    )}
                                </div>
                            </div>

                            {/* Variant Images */}
                            {variant.isEditing ? (
                                <div className="mt-4">
                                    <ImageUpload
                                        images={variant.images || []}
                                        onImagesChange={(images) => updateVariantField(index, 'images', images)}
                                        maxImages={5}
                                        label="Variant Images"
                                    />
                                </div>
                            ) : (
                                // Show existing images when not editing
                                variant.images && variant.images.length > 0 && (
                                    <div className="mt-4">
                                        <Label className="text-sm font-medium">Variant Images</Label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mt-2">
                                            {variant.images.map((image, imgIndex) => (
                                                <div key={image.id || imgIndex} className="relative">
                                                    <div className="aspect-square rounded-lg overflow-hidden border-2 border-gray-200">
                                                        <img
                                                            src={image.url}
                                                            alt={image.alt || `Variant image ${imgIndex + 1}`}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="absolute top-1 left-1 bg-blue-500 text-white text-xs px-1 py-0.5 rounded">
                                                        Shopify
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            )}

                            {/* Show option values */}
                            {(variant.option1 || variant.option2 || variant.option3) && (
                                <div className="mt-4 p-3 bg-gray-50 rounded">
                                    <Label className="text-sm font-medium">Option Values</Label>
                                    <div className="flex gap-2 mt-1">
                                        {variant.option1 && <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">{variant.option1}</span>}
                                        {variant.option2 && <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">{variant.option2}</span>}
                                        {variant.option3 && <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">{variant.option3}</span>}
                                    </div>
                                </div>
                            )}

                            {/* Options helper text */}
                            {variant.isEditing && options.length > 0 && (
                                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                                    <p className="text-sm text-blue-800">
                                        💡 <strong>Tip:</strong> Select option values above to automatically generate the variant title.
                                        You can still manually edit the title if needed.
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}

                    {variants.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            <p>No variants found.</p>
                            <p className="text-sm">Click "Add Variant" to create your first variant.</p>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'options' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                            Configure product options to create variant combinations.
                        </p>
                        <Button
                            type="button"
                            onClick={addOption}
                            size="sm"
                            disabled={options.length >= 3}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Option
                        </Button>
                    </div>

                    {options.map((option, optionIndex) => (
                        <div key={optionIndex} className="border rounded-lg p-4">
                            <div className="flex justify-between items-center mb-3">
                                <div className="flex-1 mr-4">
                                    <Label htmlFor={`option-name-${optionIndex}`}>Option Name</Label>
                                    <Input
                                        id={`option-name-${optionIndex}`}
                                        value={option.name}
                                        onChange={(e) => updateOption(optionIndex, 'name', e.target.value)}
                                        placeholder="e.g., Color, Size, Material"
                                        className="mt-1"
                                    />
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => removeOption(optionIndex)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>

                            <div className="space-y-2">
                                <Label>Option Values</Label>
                                {option.values.map((value, valueIndex) => (
                                    <div key={valueIndex} className="flex gap-2">
                                        <Input
                                            value={value}
                                            onChange={(e) => updateOptionValue(optionIndex, valueIndex, e.target.value)}
                                            placeholder="e.g., Red, Blue, Small, Large"
                                            className="flex-1"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => removeOptionValue(optionIndex, valueIndex)}
                                            disabled={option.values.length === 1}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => addOptionValue(optionIndex)}
                                >
                                    <Plus className="w-4 h-4 mr-1" />
                                    Add Value
                                </Button>
                            </div>
                        </div>
                    ))}

                    {options.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            <p>No options configured yet.</p>
                            <p className="text-sm">Add options like Color, Size, etc. to create variant combinations.</p>
                        </div>
                    )}

                    {options.length > 0 && (
                        <div className="space-y-4 pt-4">
                            {/* Variant Generation Option */}
                            {/*<div className={`p-4 border rounded-lg ${*/}
                            {/*    variants.length > 0 ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50 border-gray-200'*/}
                            {/*}`}>*/}
                                {/*<div className="flex items-center space-x-3">*/}
                                {/*    <input*/}
                                {/*        type="checkbox"*/}
                                {/*        id="generate-variants"*/}
                                {/*        checked={generateVariants}*/}
                                {/*        onChange={(e) => setGenerateVariants(e.target.checked)}*/}
                                {/*        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"*/}
                                {/*    />*/}
                                {/*    <label htmlFor="generate-variants" className="text-sm font-medium text-gray-700">*/}
                                {/*        Auto-generate variants from all option combinations*/}
                                {/*    </label>*/}
                                {/*</div>*/}
                                {/*<p className="text-xs text-gray-500 mt-1 ml-7">*/}
                                {/*    When enabled, this will create variants for all possible combinations of option values.*/}
                                {/*</p>*/}

                                {/*{variants.length > 0 && (*/}
                                {/*    <div className="mt-2 ml-7 p-2 bg-yellow-100 border border-yellow-300 rounded text-xs text-yellow-800">*/}
                                {/*        ⚠️ <strong>Important:</strong> Adding new option values to products with existing variants requires creating variants for those values.*/}
                                {/*        Enable this option to automatically create variants, or manually create them first.*/}
                                {/*    </div>*/}
                                {/*)}*/}
                            {/*</div>*/}

                            {/* Action Buttons */}
                            <div className="flex justify-center gap-3">
                                <Button
                                    type="button"
                                    onClick={saveOptions}
                                    disabled={saving}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                    {saving ? 'Saving...' : 'Save Options'}
                                </Button>

                                {variants.length > 0 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={cleanupOptions}
                                        disabled={saving}
                                        className="border-red-300 text-red-700 hover:bg-red-50"
                                    >
                                        {saving ? 'Cleaning...' : 'Cleanup Unused Values'}
                                    </Button>
                                )}
                            </div>

                            {/* Helper Text */}
                            <div className="text-center">
                                <p className="text-xs text-gray-500">
                                    💡 Use "Cleanup" to remove option values that aren't used by any variants
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </Card>
    );
}
