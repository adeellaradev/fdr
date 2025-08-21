import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { CircleAlert, Link, Save, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

export default function ConnectorSettingsModal({ connector, onClose }: { connector: Connector; onClose: () => void }) {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState(false);

    const handleInstall = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!url) {
                setLoading(false);
                return;
            }
            
            const response = await fetch(`${route('shopify.install')}?shop=${encodeURIComponent(url)}`);
            const result = await response.json();

            if (result.redirect_url) {
                window.location.href = result.redirect_url;
            }
        } catch (error) {
            console.error('Installation failed:', error);
            setLoading(false);
            setErrors(error)
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="relative w-[90%] max-w-3xl rounded-md bg-white p-6 shadow-lg dark:bg-gray-900">
                <button onClick={onClose} className="absolute top-3 right-3 text-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                    <X className="w-4" />
                </button>

                {/* Image and Title */}
                <div className="mb-4 flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white">
                        <img src={connector.icon} alt={connector.name} className="h-10 w-10 object-contain" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold">{connector.name} Settings</h2>
                        <p className="text-xs text-gray-400">Configure your integration settings</p>
                    </div>
                </div>

                <div className="flex items-start gap-2 rounded-md border border-theme-primary bg-green-50 p-4 text-theme-primary dark:bg-green-900/20 dark:text-green-300">
                    <CircleAlert />
                    <div>
                        <p className="text-sm">
                            Connect your Shopify store to automatically sync products and orders. You'll need to provide access permissions during the
                            connection process.
                        </p>
                    </div>
                </div>
                <form onSubmit={handleInstall}>
                    <div className="mt-4 mb-2">
                        <h2>{connector.name} Store URL</h2>
                        <div className="relative mt-2 w-full">
                            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                                <Link className="h-4 w-4" />
                            </span>
                            <Input
                                id="shop"
                                type="text"
                                name="shop"
                                placeholder="Add URL"
                                className="w-full rounded-md border border-gray-300 py-2 pr-3 pl-10 text-sm focus:ring-2 focus:ring-green-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                            />
                            <InputError message={errors[0]} />
                        </div>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Enter your <strong>{connector.name}</strong> Store URL
                    </p>

                    <div className="mt-4 flex">
                        <button
                            disabled={loading}
                            className="ml-auto inline-flex items-center gap-1 rounded bg-theme-primary hover:bg-theme-primary-opacity px-4 py-1.5 text-sm text-white">
                            <Save className="mr-1 w-4" />
                            {loading ? 'Connecting...' : `Connect ${connector.name} Store`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
