import { Plus } from 'lucide-react';
import React, { useRef, useState, useEffect } from 'react';

export default function PackingSlipLogo({ data, setData }) {
    const [preview, setPreview] = useState(null);
    
    useEffect(() => {
        if (typeof data.packing_slip_logo === 'string') {
            setPreview(data.packing_slip_logo);
            setData('packing_slip_logo', null);
        }
    }, [data.packing_slip_logo]);


    const handleChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setData('packing_slip_logo', file);
        setPreview(URL.createObjectURL(file));
    };

    return (
        <div className="col-span-12">
    <label
        htmlFor="packing_slip_logo"
        className="block mb-2 text-sm font-medium dark:text-white"
    >
        Packing Slip Logo
    </label>

    {preview && (
        <div className="mb-2">
            <img
                src={preview}
                alt="Preview"
                className="h-20 w-20 rounded border object-cover"
            />
        </div>
    )}

    {/* Hidden file input */}
    <input
        type="file"
        id="packing_slip_logo"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
    />

    {/* Custom file upload button */}
    <label
        htmlFor="packing_slip_logo"
        className="inline-flex justify-center items-center gap-2 cursor-pointer bg-gray-50 dark:bg-gray-900 w-full text-sm text-gray-700 dark:text-gray-200 font-semibold px-4 py-2 rounded-sm"
    >
        <Plus />
        Upload Logo
    </label>
</div>

    );
}
