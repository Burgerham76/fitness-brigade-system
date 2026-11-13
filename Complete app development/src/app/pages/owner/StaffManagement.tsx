import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Pencil, UserX, Plus } from 'lucide-react';
import { toast } from 'sonner';

export function StaffManagement() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deactivateStaffId, setDeactivateStaffId] = useState<number | null>(null);
  const [newStaff, setNewStaff] = useState({ name: '', email: '', role: 'staff' });

  const staffAccounts = [
    { id: 1, name: 'Maria Santos', email: 'maria@gym.com', role: 'Staff', status: 'active' },
    { id: 2, name: 'Pedro Ramos', email: 'pedro@gym.com', role: 'Staff', status: 'active' },
    { id: 3, name: 'Ana Gonzales', email: 'ana@gym.com', role: 'Staff', status: 'inactive' },
  ];

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Staff account created for ${newStaff.name}`);
    setIsCreateModalOpen(false);
    setNewStaff({ name: '', email: '', role: 'staff' });
  };

  const handleDeactivate = () => {
    if (deactivateStaffId) {
      const staff = staffAccounts.find(s => s.id === deactivateStaffId);
      toast.success(`${staff?.name} has been deactivated`);
      setDeactivateStaffId(null);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111111]">Staff Account Management</h1>
            <p className="text-gray-600">Manage gym staff accounts</p>
          </div>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#CC0000] hover:bg-[#AA0000]">
                <Plus className="mr-2 h-4 w-4" />
                Create Staff Account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Staff Account</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateStaff} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={newStaff.role} onValueChange={(value) => setNewStaff(prev => ({ ...prev, role: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full bg-[#CC0000] hover:bg-[#AA0000]">
                  Create Account
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Staff Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staffAccounts.map((staff) => (
                <TableRow key={staff.id}>
                  <TableCell className="font-medium">{staff.name}</TableCell>
                  <TableCell>{staff.email}</TableCell>
                  <TableCell>{staff.role}</TableCell>
                  <TableCell>
                    <Badge className={staff.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
                      {staff.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeactivateStaffId(staff.id)}
                        disabled={staff.status === 'inactive'}
                      >
                        <UserX className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={!!deactivateStaffId} onOpenChange={() => setDeactivateStaffId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate Staff Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to deactivate {staffAccounts.find(s => s.id === deactivateStaffId)?.name}?
              They will no longer be able to access the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeactivate} className="bg-[#CC0000] hover:bg-[#AA0000]">
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
