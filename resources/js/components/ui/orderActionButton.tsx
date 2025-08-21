import {  useState } from 'react';
import { Dialog } from '@headlessui/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Truck, Package, CheckCircle } from 'lucide-react';
import { getCsrfToken } from '@/utils/csrf';
import { Order } from '@/pages/admin/orders';
import { useToast } from '@/components/ui/toaster-provider';

export interface Box {
    id: number|null;
    name: string;
    description: string;
    box_l: number;
    box_w: number;
    box_h: number;
    packaging_weight: number;
    cost: number;
    carrier: string;
    shipping_service: string;
    status?: string;
}

export function OrderActionButton({ order }: { order: Order }) {
    const [isOpen, setIsOpen] = useState(false);
    const [boxList, setBoxList] = useState<Box[]>(order?.boxes ?? []);
    const { showToast } = useToast();

    const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const newBox: Box = {
            id: null as number,
            name: formData.get('name') as string,
            description: formData.get('description') as string,
            box_l: parseFloat(formData.get('box_l') as string),
            box_w: parseFloat(formData.get('box_w') as string),
            box_h: parseFloat(formData.get('box_h') as string),
            packaging_weight: parseFloat(formData.get('packaging_weight') as string),
            cost: parseFloat(formData.get('cost') as string),
            carrier: formData.get('carrier') as string,
            shipping_service: formData.get('shipping_service') as string,
            status: 'pending',
        };

        setBoxList((prev) => [...prev, newBox]);
        e.currentTarget.reset(); // Clear the form fields
    };

    const handleRemoveBox = async (boxId: string) => {
        try {
            const response = await fetch(`/api/box-sizes/${boxId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
            });

            if (!response.ok) {
                const error = await response.json();
                console.error('Error:', error);
                return;
            }

            setBoxList((prev) => prev.filter((box) => box.id != boxId));
            setIsOpen(false);

            const result = await response.json();

            showToast({
                title: 'Box Removed',
                description: result?.message || 'Deleted',
                variant: 'destructive',
            });
        } catch (err) {
            console.error('Deletion failed:', err);
        }
    };


    const shippedBoxes = boxList.filter(box => box.status === 'shipped').length;
    const totalBoxes = boxList.length;
    const fulfillmentProgress = totalBoxes > 0 ? (shippedBoxes / totalBoxes) * 100 : 0;

    const handleSaveAll = async () => {
        try {
            const response = await fetch(`/api/box-sizes/${order.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ boxes: boxList }),
            });

            if (!response.ok) {
                const error = await response.json();
                console.error('Error:', error);
                return;
            }

            const result = await response.json();

            // Reset and close
            setBoxList(result.boxes);
            setIsOpen(false);
        } catch (err) {
            console.error('Submission failed:', err);
        }
    };

    const handleMarkAsShipped = async (boxId: number) => {
        try {
            const response = await fetch(`/api/box-sizes/${boxId}/status`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ status: 'shipped' }),
            });

            if (!response.ok) {
                const error = await response.json();
                console.error('Error:', error);
                return;
            }

            const result = await response.json();

            setBoxList((prev) =>
                prev.map((box) =>
                    box.id === boxId ? { ...box, ...result.box } : box
                )
            );

            // Reset and close
            // setBoxList(result.boxes);
            setIsOpen(false);
        } catch (err) {
            console.error('Submission failed:', err);
        }
    };


    return (
        <>
            <Button
                className="rounded-md bg-theme-primary hover:bg-theme-primary-opacity cursor-pointer px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-50"
                disabled={true}
                size="sm"
                onClick={() => setIsOpen(true)}>
                <Package className="w-4 h-4 mr-1" />
                Manage Shipment
            </Button>

            <Dialog open={isOpen} onClose={() => setIsOpen(false)} className="relative z-50">
                <div className="fixed inset-0 bg-black/40" aria-hidden="true" />

                <div className="fixed inset-0 flex items-center justify-center p-4">
                    {/* <div className={`bg-black w-full ${boxList.length > 0 ? 'max-w-5xl' : 'max-w-md'} rounded-lg p-8 shadow-xl`}> */}
                    <div className="dark:bg-black bg-white w-full max-w-5xl rounded-lg p-8 shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold dark:text-white">Manage Shipment -
                                Order {order.name || `#${order.order_number}`}</h2>
                            <div className="flex items-center gap-2 dark:text-white">
                                <Truck className="w-4 h-4" />
                                <span className="text-sm">{shippedBoxes}/{totalBoxes} boxes shipped</span>
                                <div className="w-20 h-2 bg-gray-600 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-theme-primary transition-all duration-300"
                                        style={{ width: `${fulfillmentProgress}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-8">
                            {/* <form className={`space-y-4 ${boxList.length > 0 ? 'w-1/2' : 'w-full'}`} onSubmit={handleFormSubmit}> */}
                            <form className="space-y-4 w-1/2" onSubmit={handleFormSubmit}>
                                <div>
                                    <Label htmlFor="boxDetails">Box Details</Label>
                                    <Input id="name" name="name" placeholder="e.g., 1 Large Box" required />
                                </div>

                                <div>
                                    <Label htmlFor="description">Box Description</Label>
                                    <Input id="description" name="description" placeholder="e.g., 1 Large Box"
                                           required />
                                </div>

                                <div>
                                    <Label htmlFor="box_l">Length (cm)</Label>
                                    <Input id="box_l" name="box_l" type="number" step="0.01" placeholder="e.g., 2.5"
                                           required />
                                </div>

                                <div>
                                    <Label htmlFor="box_w">width (cm)</Label>
                                    <Input id="box_w" name="box_w" type="number" step="0.01" placeholder="e.g., 2.5"
                                           required />
                                </div>

                                <div>
                                    <Label htmlFor="box_h">Height (cm)</Label>
                                    <Input id="box_h" name="box_h" type="number" step="0.01" placeholder="e.g., 2.5"
                                           required />
                                </div>

                                <div>
                                    <Label htmlFor="packaging_weight">Weight (kg)</Label>
                                    <Input id="packaging_weight" name="packaging_weight" type="number" step="0.01" placeholder="e.g., 15.00"
                                           required />
                                </div>

                                <div>
                                    <Label htmlFor="cost">Cost ($)</Label>
                                    <Input id="cost" name="cost" type="number" step="0.01" placeholder="e.g., 15.00"
                                           required />
                                </div>

                                <div>
                                    <Label htmlFor="carrier">Shopify Carrier</Label>
                                    <Input id="carrier" name="carrier" placeholder="e.g., USPS"
                                           required />
                                </div>

                                <div>
                                    <Label htmlFor="shipping_service">Shipping Service</Label>
                                    <Input id="shipping_service" name="shipping_service"
                                           placeholder="e.g., Priority Mail"
                                           required />
                                </div>

                                <div className="flex justify-end gap-2 pt-4">
                                    <Button variant="secondary" type="button" onClick={() => setIsOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        className="rounded-md bg-theme-primary hover:bg-theme-primary-opacity cursor-pointer px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-50"
                                        type="submit"
                                    >
                                        Add Box
                                    </Button>
                                </div>
                            </form>

                            <div className="w-1/2">
                                <h3 className="text-sm font-semibold dark:text-white mb-1">Shipment Boxes
                                    ({boxList.length})</h3>
                                {boxList.length === 0 ? (
                                    <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
                                        <Package className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                                        <p className="text-gray-400 text-sm mb-2">No boxes added yet</p>
                                        <p className="text-gray-500 text-xs">Add boxes using the form on the left</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-hide">
                                            {boxList.map((box) => (
                                                <div key={box.id} className={`border p-3 rounded-lg ${
                                                    box.status === 'shipped' ? 'bg-gray-200 border-theme-primary' : 'dark:bg-gray-800 border-gray-600'
                                                }`}>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <Badge
                                                                variant={box.status === 'shipped' ? 'default' : 'secondary'}
                                                                className="text-xs">
                                                                {box.status === 'shipped' ? (
                                                                    <><CheckCircle className="w-3 h-3 mr-1" />Shipped</>
                                                                ) : (
                                                                    <><Package className="w-3 h-3 mr-1" />{box.status}</>
                                                                )}
                                                            </Badge>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            {box.status === 'pending' && (
                                                                <Button
                                                                    size="sm"
                                                                    disabled={box.id === null}
                                                                    className="bg-theme-primary hover:bg-theme-primary-opacity text-white text-xs px-2 py-1"
                                                                    onClick={() => {
                                                                        if (window.confirm('Are you sure you want to Mark as shipped this box?')) {
                                                                            handleMarkAsShipped(box.id);
                                                                        }
                                                                    }}
                                                                >
                                                                    Mark as Shipped
                                                                </Button>
                                                            )}
                                                            <Button
                                                                size="sm"
                                                                disabled={box.status === 'shipped'}
                                                                variant="destructive"
                                                                onClick={() => {
                                                                    if (window.confirm('Are you sure you want to delete this box?')) {
                                                                        handleRemoveBox(box.id);
                                                                    }
                                                                }}
                                                            >
                                                                Remove
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-sm dark:text-white">
                                                        <div><strong>Box:</strong> {box.name}</div>
                                                        <div><strong>Description:</strong> {box.description}</div>
                                                        <div><strong>Length:</strong> {box.box_l} cm</div>
                                                        <div><strong>Height:</strong> {box.box_w} cm</div>
                                                        <div><strong>Height:</strong> {box.box_h} cm</div>
                                                        <div><strong>Weight:</strong> {box.packaging_weight} cm</div>
                                                        <div><strong>Cost:</strong> ${box.cost}</div>
                                                        <div><strong>Carrier:</strong> {box.carrier}</div>
                                                        <div><strong>Service:</strong> {box.shipping_service}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex justify-between mt-4">
                                            <div className="text-sm text-white">
                                                {shippedBoxes > 0 && (
                                                    <span className="text-theme-primary">
                                ✓ {shippedBoxes} of {totalBoxes} boxes shipped
                              </span>
                                                )}
                                                {shippedBoxes === totalBoxes && totalBoxes > 0 && (
                                                    <span className="text-theme-primary font-semibold ml-2">
                                🎉 Order fully fulfilled!
                              </span>
                                                )}
                                            </div>
                                            <Button
                                                className="bg-theme-primary hover:bg-theme-primary-opacity text-white"
                                                onClick={handleSaveAll}
                                            >
                                                Save All Boxes
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </Dialog>
        </>
    );
}
