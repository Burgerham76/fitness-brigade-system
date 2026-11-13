import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { UserPlus, Pencil, Trash2, UserCheck, UserX } from 'lucide-react';
import { toast } from 'sonner';

interface StaffAccount {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
}

const INITIAL_STAFF: StaffAccount[] = [
  { id: 'S001', name: 'Maria Santos', email: 'maria@fitnessbrigade.com', role: 'Staff', status: 'active' },
  { id: 'S002', name: 'Carlos Reyes', email: 'carlos@fitnessbrigade.com', role: 'Staff', status: 'active' },
  { id: 'S003', name: 'Ana Lim', email: 'ana@fitnessbrigade.com', role: 'Trainer', status: 'active' },
  { id: 'S004', name: 'Roberto Flores', email: 'roberto@fitnessbrigade.com', role: 'Trainer', status: 'active' },
  { id: 'S005', name: 'Jose Mendoza', email: 'jose@fitnessbrigade.com', role: 'Staff', status: 'inactive' },
  { id: 'S006', name: 'Luz Garcia', email: 'luz@fitnessbrigade.com', role: 'Staff', status: 'active' },
];

export function AdminStaffAccounts() {
  const [staffList, setStaffList] = useState<StaffAccount[]>(INITIAL_STAFF);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [selectedStaff, setSelectedStaff] = useState<StaffAccount | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const [formData, setFormData] = useState({ name: '', email: '', role: 'Staff' });

  const openCreate = () => {
    setFormData({ name: '', email: '', role: 'Staff' });
    setCreateOpen(true);
  };

  const openEdit = (staff: StaffAccount) => {
    setSelectedStaff(staff);
    setFormData({ name: staff.name, email: staff.email, role: staff.role });
    setEditOpen(true);
  };

  const openDeactivate = (staff: StaffAccount) => {
    setSelectedStaff(staff);
    setDeactivateOpen(true);
  };

  const openDelete = (staff: StaffAccount) => {
    setSelectedStaff(staff);
    setDeleteConfirmText('');
    setDeleteOpen(true);
  };

  const handleCreate = () => {
    if (!formData.name || !formData.email) return;
    const newStaff: StaffAccount = {
      id: `S${String(staffList.length + 1).padStart(3, '0')}`,
      name: formData.name,
      email: formData.email,
      role: formData.role,
      status: 'active',
    };
    setStaffList(prev => [...prev, newStaff]);
    setCreateOpen(false);
    toast.success(`Staff account created for ${formData.name}.`);
  };

  const handleEdit = () => {
    if (!selectedStaff || !formData.name || !formData.email) return;
    setStaffList(prev =>
      prev.map(s =>
        s.id === selectedStaff.id
          ? { ...s, name: formData.name, email: formData.email, role: formData.role }
          : s
      )
    );
    setEditOpen(false);
    toast.success(`Staff account updated.`);
  };

  const handleToggleStatus = () => {
    if (!selectedStaff) return;
    const next = selectedStaff.status === 'active' ? 'inactive' : 'active';
    setStaffList(prev =>
      prev.map(s => s.id === selectedStaff.id ? { ...s, status: next } : s)
    );
    setDeactivateOpen(false);
    toast.success(
      next === 'inactive'
        ? `${selectedStaff.name}'s account has been deactivated.`
        : `${selectedStaff.name}'s account has been reactivated.`
    );
  };

  const handleDelete = () => {
    if (!selectedStaff || deleteConfirmText !== selectedStaff.name) return;
    setStaffList(prev => prev.filter(s => s.id !== selectedStaff.id));
    setDeleteOpen(false);
    toast.success(`${selectedStaff.name}'s account has been permanently deleted.`);
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111111]">Staff Account Management</h1>
          <p className="text-gray-600">Manage all staff and trainer accounts</p>
        </div>
        <Button className="bg-[#CC0000] hover:bg-[#AA0000]" onClick={openCreate}>
          <UserPlus className="mr-2 h-5 w-5" />
          Create Staff Account
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Staff Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {staffList.map(staff => (
                  <tr key={staff.id} className="py-3">
                    <td className="py-3 font-medium text-[#111111]">{staff.name}</td>
                    <td className="py-3 text-gray-600">{staff.email}</td>
                    <td className="py-3">
                      <Badge variant="outline">{staff.role}</Badge>
                    </td>
                    <td className="py-3">
                      <Badge className={staff.status === 'active' ? 'bg-green-500 text-white' : 'bg-gray-400 text-white'}>
                        {staff.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-gray-500 hover:text-[#111111]"
                          title="Edit"
                          onClick={() => openEdit(staff)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className={`h-8 w-8 p-0 ${staff.status === 'active' ? 'text-amber-500 hover:text-amber-700' : 'text-green-600 hover:text-green-800'}`}
                          title={staff.status === 'active' ? 'Deactivate' : 'Reactivate'}
                          onClick={() => openDeactivate(staff)}
                        >
                          {staff.status === 'active' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                          title="Delete permanently"
                          onClick={() => openDelete(staff)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Staff Account</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="create-name">Full Name</Label>
              <Input
                id="create-name"
                value={formData.name}
                onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Maria Santos"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-email">Email</Label>
              <Input
                id="create-email"
                type="email"
                value={formData.email}
                onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                placeholder="name@fitnessbrigade.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-role">Role</Label>
              <Select value={formData.role} onValueChange={v => setFormData(p => ({ ...p, role: v }))}>
                <SelectTrigger id="create-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Staff">Staff</SelectItem>
                  <SelectItem value="Trainer">Trainer</SelectItem>
                  <SelectItem value="Owner">Owner</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button
              className="bg-[#CC0000] hover:bg-[#AA0000]"
              onClick={handleCreate}
              disabled={!formData.name || !formData.email}
            >
              Create Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Staff Account</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Full Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-role">Role</Label>
              <Select value={formData.role} onValueChange={v => setFormData(p => ({ ...p, role: v }))}>
                <SelectTrigger id="edit-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Staff">Staff</SelectItem>
                  <SelectItem value="Trainer">Trainer</SelectItem>
                  <SelectItem value="Owner">Owner</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button
              className="bg-[#CC0000] hover:bg-[#AA0000]"
              onClick={handleEdit}
              disabled={!formData.name || !formData.email}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate/Reactivate Confirmation */}
      <Dialog open={deactivateOpen} onOpenChange={setDeactivateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedStaff?.status === 'active' ? 'Deactivate Account' : 'Reactivate Account'}
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            {selectedStaff?.status === 'active' ? (
              <p className="text-gray-600">
                Are you sure you want to deactivate{' '}
                <span className="font-semibold text-[#111111]">{selectedStaff?.name}</span>?
                Their account will be suspended but can be reactivated later.
              </p>
            ) : (
              <p className="text-gray-600">
                Are you sure you want to reactivate{' '}
                <span className="font-semibold text-[#111111]">{selectedStaff?.name}</span>?
                They will regain full access to their account.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeactivateOpen(false)}>Cancel</Button>
            <Button
              className={selectedStaff?.status === 'active' ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}
              onClick={handleToggleStatus}
            >
              {selectedStaff?.status === 'active' ? 'Yes, Deactivate' : 'Yes, Reactivate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation — type-to-confirm */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600">Permanently Delete Account</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-gray-600">
              This action is <span className="font-semibold text-[#111111]">irreversible</span>. The account for{' '}
              <span className="font-semibold text-[#111111]">{selectedStaff?.name}</span> will be permanently removed from the system.
            </p>
            <div className="rounded-md border border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-700">
                To confirm, type the staff member's full name exactly:
                <span className="ml-1 font-mono font-semibold">{selectedStaff?.name}</span>
              </p>
            </div>
            <div className="space-y-2">
              <Input
                value={deleteConfirmText}
                onChange={e => setDeleteConfirmText(e.target.value)}
                placeholder="Type name to confirm"
                className="border-red-300 focus:border-red-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteConfirmText !== selectedStaff?.name}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
