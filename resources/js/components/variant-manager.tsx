import React, { JSX, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Trash2, Plus, Copy } from 'lucide-react';

export interface ProductVariant {
    id?: string; // Temporary ID for new variants, Shopify ID for existing
    title?: string;
    price: string;
    compareAtPrice?: string;
    sku?: string;
    inventoryQuantity: string;
    weight?: string;
    barcode?: string;
    option1?: string;
    option2?: string;
    option3?: string;
    isNew?: boolean;
}

export interface ProductOption {
    name: string;
    values: string[];
}

interface VariantManagerProps {
    variants: ProductVariant[];
    options: ProductOption[];
    onVariantsChange: (variants: ProductVariant[]) => void;
    onOptionsChange: (options: ProductOption[]) => void;
    readOnly?: boolean;
}

export default function VariantManager({
    variants,
    options,
    onVariantsChange,
    onOptionsChange,
    readOnly = false
}: VariantManagerProps): JSX.Element {
    const [activeTab, setActiveTab] = useState<'options' | 'variants'>('options');

    // Generate variants from option combinations
    const generateVariants = () => {
        if (options.length === 0) return;

        const combinations: ProductVariant[] = [];

        if (options.length === 1) {
            options[0].values.forEach((value1, index) => {
                combinations.push({
                    id: `temp-${Date.now()}-${index}`,
                    title: value1,
                    price: '0.00',
                    inventoryQuantity: '0',
                    option1: value1,
                    isNew: true
                });
            });
        } else if (options.length === 2) {
            options[0].values.forEach((value1) => {
                options[1].values.forEach((value2, index) => {
                    combinations.push({
                        id: `temp-${Date.now()}-${value1}-${value2}`,
                        title: `${value1} / ${value2}`,
                        price: '0.00',
                        inventoryQuantity: '0',
                        option1: value1,
                        option2: value2,
                        isNew: true
                    });
                });
            });
        } else if (options.length === 3) {
            options[0].values.forEach((value1) => {
                options[1].values.forEach((value2) => {
                    options[2].values.forEach((value3, index) => {
                        combinations.push({
                            id: `temp-${Date.now()}-${value1}-${value2}-${value3}`,
                            title: `${value1} / ${value2} / ${value3}`,
                            price: '0.00',
                            inventoryQuantity: '0',
                            option1: value1,
                            option2: value2,
                            option3: value3,
                            isNew: true
                        });
                    });
                });
            });
        }

        onVariantsChange(combinations);
    };

    const addOption = () => {
        if (options.length >= 3) return; // Shopify limit

        const newOptions = [...options, { name: '', values: [''] }];
        onOptionsChange(newOptions);
    };

    const updateOption = (index: number, field: 'name', value: string) => {
        const newOptions = [...options];
        newOptions[index][field] = value;
        onOptionsChange(newOptions);
    };

    const addOptionValue = (optionIndex: number) => {
        const newOptions = [...options];
        newOptions[optionIndex].values.push('');
        onOptionsChange(newOptions);
    };

    const updateOptionValue = (optionIndex: number, valueIndex: number, value: string) => {
        const newOptions = [...options];
        newOptions[optionIndex].values[valueIndex] = value;
        onOptionsChange(newOptions);
    };

    const removeOptionValue = (optionIndex: number, valueIndex: number) => {
        const newOptions = [...options];
        if (newOptions[optionIndex].values.length > 1) {
            newOptions[optionIndex].values.splice(valueIndex, 1);
            onOptionsChange(newOptions);
        }
    };

    const removeOption = (index: number) => {
        const newOptions = options.filter((_, i) => i !== index);
        onOptionsChange(newOptions);

        // Clear variants when options change
        onVariantsChange([]);
    };

    const updateVariant = (index: number, field: keyof ProductVariant, value: string) => {
        const newVariants = [...variants];
        (newVariants[index] as any)[field] = value;
        onVariantsChange(newVariants);
    };

    const addVariant = () => {
        const newVariant: ProductVariant = {
            id: `temp-${Date.now()}`,
            title: 'Default Title',
            price: '0.00',
            inventoryQuantity: '0',
            isNew: true
        };
        onVariantsChange([...variants, newVariant]);
    };

    const removeVariant = (index: number) => {
        const newVariants = variants.filter((_, i) => i !== index);
        onVariantsChange(newVariants);
    };

    const duplicateVariant = (index: number) => {
        const variantToDuplicate = { ...variants[index] };
        variantToDuplicate.id = `temp-${Date.now()}`;
        variantToDuplicate.title = `${variantToDuplicate.title} (Copy)`;
        variantToDuplicate.isNew = true;

        const newVariants = [...variants];
        newVariants.splice(index + 1, 0, variantToDuplicate);
        onVariantsChange(newVariants);
    };

    if (readOnly) {
        return (
            <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Product Variants ({variants.length})</h3>
                <div className="space-y-4">
                    {variants.map((variant, index) => (
                        <div key={variant.id || index} className="border rounded-lg p-4 bg-gray-50">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">Title</Label>
                                    <p className="text-sm">{variant.title || 'Default Title'}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Price</Label>
                                    <p className="text-sm">${variant.price}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">SKU</Label>
                                    <p className="text-sm">{variant.sku || 'N/A'}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Inventory</Label>
                                    <p className="text-sm">{variant.inventoryQuantity}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        );
    }

    return (
        <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Product Variants</h3>
                <div className="flex space-x-2">
                    <Button
                        type="button"
                        variant={activeTab === 'options' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab('options')}
                    >
                        Options
                    </Button>
                    <Button
                        type="button"
                        variant={activeTab === 'variants' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab('variants')}
                    >
                        Variants ({variants.length})
                    </Button>
                </div>
            </div>

            {activeTab === 'options' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                            Configure product options (Color, Size, etc.) to generate variants automatically.
                        </p>
                        <Button
                            type="button"
                            onClick={addOption}
                            size="sm"
                            disabled={options.length >= 3}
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

                    {options.length > 0 && (
                        <div className="flex justify-center pt-4">
                            <Button
                                type="button"
                                onClick={generateVariants}
                                className="bg-green-600 hover:bg-green-700 text-white"
                            >
                                Generate Variants from Options
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'variants' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                            Manage individual product variants. Each variant can have its own price, SKU, and inventory.
                        </p>
                        <Button
                            type="button"
                            onClick={addVariant}
                            size="sm"
                        >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Variant
                        </Button>
                    </div>

                    {variants.map((variant, index) => (
                        <div key={variant.id || index} className="border rounded-lg p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-medium">Variant {index + 1}</h4>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => duplicateVariant(index)}
                                    >
                                        <Copy className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeVariant(index)}
                                        disabled={variants.length === 1}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <Label htmlFor={`variant-title-${index}`}>Title</Label>
                                    <Input
                                        id={`variant-title-${index}`}
                                        value={variant.title || ''}
                                        onChange={(e) => updateVariant(index, 'title', e.target.value)}
                                        placeholder="Variant title"
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor={`variant-price-${index}`}>Price</Label>
                                    <Input
                                        id={`variant-price-${index}`}
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={variant.price}
                                        onChange={(e) => updateVariant(index, 'price', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor={`variant-compare-price-${index}`}>Compare At Price</Label>
                                    <Input
                                        id={`variant-compare-price-${index}`}
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={variant.compareAtPrice || ''}
                                        onChange={(e) => updateVariant(index, 'compareAtPrice', e.target.value)}
                                        placeholder="Optional"
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor={`variant-sku-${index}`}>SKU</Label>
                                    <Input
                                        id={`variant-sku-${index}`}
                                        value={variant.sku || ''}
                                        onChange={(e) => updateVariant(index, 'sku', e.target.value)}
                                        placeholder="Stock keeping unit"
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor={`variant-inventory-${index}`}>Inventory Quantity</Label>
                                    <Input
                                        id={`variant-inventory-${index}`}
                                        type="number"
                                        min="0"
                                        value={variant.inventoryQuantity}
                                        onChange={(e) => updateVariant(index, 'inventoryQuantity', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor={`variant-weight-${index}`}>Weight (kg)</Label>
                                    <Input
                                        id={`variant-weight-${index}`}
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={variant.weight || ''}
                                        onChange={(e) => updateVariant(index, 'weight', e.target.value)}
                                        placeholder="0.00"
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor={`variant-barcode-${index}`}>Barcode</Label>
                                    <Input
                                        id={`variant-barcode-${index}`}
                                        value={variant.barcode || ''}
                                        onChange={(e) => updateVariant(index, 'barcode', e.target.value)}
                                        placeholder="Product barcode"
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            {/* Show option values for generated variants */}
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
                        </div>
                    ))}

                    {variants.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            <p>No variants created yet.</p>
                            <p className="text-sm">Add variants manually or use the Options tab to generate them automatically.</p>
                        </div>
                    )}
                </div>
            )}
        </Card>
    );
}
