import React, { useState, useRef, JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Upload, Image as ImageIcon, Plus } from 'lucide-react';

export interface ImageData {
    id?: string;
    url: string;
    alt?: string;
    file?: File;
    isNew?: boolean;
    isDeleted?: boolean;
}

interface ImageUploadProps {
    images: ImageData[] | undefined;
    onImagesChange: (images: ImageData[]) => void;
    maxImages?: number;
    label?: string;
    accept?: string;
    className?: string;
}

export default function ImageUpload({
    images,
    onImagesChange,
    maxImages = 10,
    label = "Images",
    accept = "image/*",
    className = ""
}: ImageUploadProps) : JSX.Element{
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);

    // Ensure images is always an array
    const safeImages = images || [];


    const handleFileSelect = (files: FileList | null) => {
        if (!files) return;

        const newImages: ImageData[] = [];
        const activeImages = safeImages.filter(img => !img.isDeleted);
        const remainingSlots = maxImages - activeImages.length;
        const filesToProcess = Math.min(files.length, remainingSlots);

        for (let i = 0; i < filesToProcess; i++) {
            const file = files[i];
            if (file.type.startsWith('image/')) {
                const imageData: ImageData = {
                    id: `temp-${Date.now()}-${i}`,
                    url: URL.createObjectURL(file),
                    alt: file.name,
                    file: file,
                    isNew: true
                };
                newImages.push(imageData);
            }
        }

        onImagesChange([...safeImages, ...newImages]);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleFileSelect(e.target.files);
        // Reset input so same file can be selected again
        e.target.value = '';
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        handleFileSelect(e.dataTransfer.files);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
    };

    const removeImage = async (index: number) => {
        const imageToRemove = safeImages[index];

        // If it's an existing Shopify image (has an id and is not new), we need to delete it from Shopify
        if (imageToRemove.id && !imageToRemove.isNew) {
            // Mark the image for deletion instead of removing it immediately
            const updatedImages = safeImages.map((img, i) =>
                i === index ? { ...img, isDeleted: true } : img
            );
            onImagesChange(updatedImages);
        } else {
            // For new images, just remove from the local state
            const updatedImages = safeImages.filter((_, i) => i !== index);
            onImagesChange(updatedImages);
        }
    };

    const addImageByUrl = (url: string) => {
        const activeImages = safeImages.filter(img => !img.isDeleted);
        if (url.trim() && activeImages.length < maxImages) {
            const imageData: ImageData = {
                id: `url-${Date.now()}`,
                url: url.trim(),
                alt: 'Product image',
                isNew: true
            };
            onImagesChange([...safeImages, imageData]);
        }
    };

    const updateImageAlt = (index: number, alt: string) => {
        const updatedImages = safeImages.map((img, i) =>
            i === index ? { ...img, alt } : img
        );
        onImagesChange(updatedImages);
    };

    return (
        <div className={`space-y-4 ${className}`}>
            <div className="flex justify-between items-center">
                <Label className="text-base font-medium">{label}</Label>
                <span className="text-sm text-gray-500">
                    {safeImages.filter(img => !img.isDeleted).length}/{maxImages} images
                </span>
            </div>

            {/* Image Grid - Show existing images */}
            <div>
                {safeImages.filter(img => !img.isDeleted).length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
                        {safeImages.map((image, index) => {
                            // Skip deleted images
                            if (image.isDeleted) return null;

                            return (
                                <div key={image.id || index} className="relative group">
                                    <div className="aspect-square rounded-lg overflow-hidden border-2 border-gray-200">
                                        <img
                                            src={image.url}
                                            alt={image.alt || `Image ${index + 1}`}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                // Handle broken image URLs
                                                const target = e.target as HTMLImageElement;
                                                target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMiA5VjEzTTEyIDE3SDE2TDEyIDEzSDgiIHN0cm9rZT0iIzlDQTNBRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+';
                                            }}
                                        />
                                    </div>

                                    {/* Remove button */}
                                    <button
                                        type="button"
                                        onClick={() => removeImage(index)}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        title={image.id && !image.isNew ? "Delete from Shopify" : "Remove image"}
                                    >
                                        <X className="w-4 h-4" />
                                    </button>

                                    {/* Existing image indicator */}
                                    {image.id && !image.isNew && (
                                        <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                                            Shopify
                                        </div>
                                    )}

                                    {/* Alt text input */}
                                    <Input
                                        type="text"
                                        placeholder="Alt text (optional)"
                                        value={image.alt || ''}
                                        onChange={(e) => updateImageAlt(index, e.target.value)}
                                        className="mt-2 text-xs"
                                    />
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-4 mb-4">
                        <p className="text-sm text-gray-500">No images uploaded yet</p>
                    </div>
                )}
            </div>

            {/* Upload Area */}
            {safeImages.filter(img => !img.isDeleted).length < maxImages && (
                <div className="space-y-4">
                    {/* Drag & Drop Area */}
                    <div
                        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                            dragOver
                                ? 'border-blue-400 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                        }`}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <div className="flex flex-col items-center space-y-2">
                            <ImageIcon className="w-12 h-12 text-gray-400" />
                            <div>
                                <p className="text-lg font-medium">Drop images here or click to browse</p>
                                <p className="text-sm text-gray-500">
                                    PNG, JPG, GIF up to 10MB each
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* URL Input */}
                    <div className="flex gap-2">
                        <Input
                            type="url"
                            placeholder="Or paste image URL..."
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const target = e.target as HTMLInputElement;
                                    addImageByUrl(target.value);
                                    target.value = '';
                                }
                            }}
                            className="flex-1"
                        />
                        <Button
                            type="button"
                            variant="outline"
                            onClick={(e) => {
                                const input = (e.target as HTMLElement).parentElement?.querySelector('input') as HTMLInputElement;
                                if (input) {
                                    addImageByUrl(input.value);
                                    input.value = '';
                                }
                            }}
                        >
                            <Plus className="w-4 h-4" />
                        </Button>
                    </div>

                    {/* Hidden file input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept={accept}
                        onChange={handleFileInputChange}
                        className="hidden"
                    />
                </div>
            )}
        </div>
    );
}
