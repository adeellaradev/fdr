import React, { JSX, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useForm, usePage } from '@inertiajs/react';
import { X } from 'lucide-react';
import type { SharedData } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import InputError from '@/components/input-error';

interface CreateUserModalProps {
  isOpen: boolean;
  roles: Role[];
  onClose: () => void;
}

interface Role {
    id: number;
    name: string;
}

export default function CreateUserModal({ isOpen, onClose, roles }: CreateUserModalProps): JSX.Element | null {
    const { auth } = usePage<SharedData>().props;
    const selectedCompany = auth?.selected_company
  const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({
    first_name: '',
    last_name: '',
    email: '',
    role_id: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    post(route('companies.users.invite', { companyId: selectedCompany?.id }), {
      preserveScroll: true,
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  };

  // Optional: Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="relative w-[90%] max-w-lg rounded-md bg-white p-6 shadow-lg dark:bg-gray-900">
              <button onClick={onClose} className="absolute top-3 right-3 text-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                  <X className="w-4" />
              </button>
              <h3 className="text-lg font-semibold">Invite a User</h3>

              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  <div>
                      <Label htmlFor="first_name">
                          First Name<span className="text-red-500">*</span>
                      </Label>
                      <Input id="name" value={data.first_name} onChange={(e) => setData('first_name', e.target.value)} required />
                      {errors.first_name && <p className="mt-1 text-sm text-red-500">{errors.first_name}</p>}
                  </div>

                  <div>
                      <Label htmlFor="last_name">
                          Last Name<span className="text-red-500">*</span>
                      </Label>
                      <Input id="last_name" value={data.last_name} onChange={(e) => setData('last_name', e.target.value)} required />
                      {errors.last_name && <p className="mt-1 text-sm text-red-500">{errors.last_name}</p>}
                  </div>

                  <div>
                      <Label htmlFor="email">
                          Email<span className="text-red-500">*</span>
                      </Label>
                      <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                      {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                  </div>
                  <div>
                      <Label htmlFor="role_id">
                          Role <span className="text-red-500">*</span>
                      </Label>
                      <Select value={data.role_id?.toString() ?? ''} onValueChange={(value) => setData('role_id', value)} disabled={processing} required>
                          <SelectTrigger id="role_id">
                              <SelectValue placeholder={'Select a role'} />
                          </SelectTrigger>
                          <SelectContent>
                              {roles?.map((role) => (
                                  <SelectItem key={role.id} value={role.id.toString()}>
                                      {role.name}
                                  </SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                      <InputError message={errors.role_id} />
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                      <Button
                          type="button"
                          onClick={onClose}
                          className="border border-gray-300 bg-theme-secondary text-white hover:bg-theme-secondary dark:border-gray-600"
                      >
                          Cancel
                      </Button>
                      <Button type="submit" disabled={processing} className="bg-theme-primary text-white hover:text-black">
                          {processing ? 'Inviting...' : 'Send Invitation'}
                      </Button>
                  </div>

                  {recentlySuccessful && <div className="mt-2 text-right text-sm text-theme-primary">Invitation sent successfully!</div>}
              </form>
          </div>
      </div>
  );
}
