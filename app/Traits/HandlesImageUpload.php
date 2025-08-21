<?php

namespace App\Traits;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

trait HandlesImageUpload
{
    /**
     * Upload and store a file with optional overwrite of old file.
     *
     * @param UploadedFile|null $file
     * @param string $directory
     * @param string|null $oldFilePath
     * @return string|null
     */
    public function uploadImage(?UploadedFile $file, string $directory = 'uploads', ?string $oldFilePath = null): ?string
    {
        if (!$file) {
            return $oldFilePath;
        }

        // Delete old file if it exists
        if ($oldFilePath && Storage::exists($oldFilePath)) {
            Storage::delete($oldFilePath);
        }

        // Store new file
        return $file->store($directory, 'public');
    }
}
