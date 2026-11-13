import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Trash2 } from 'lucide-react';

interface Client {
  id: number;
  name: string;
  sessionType: string;
  enrollmentDate: string;
}

const INITIAL_CLIENTS: Client[] = [
  { id: 1, name: 'Juan dela Cruz', sessionType: 'Personal Training', enrollmentDate: '2026-05-15' },
  { id: 2, name: 'Lisa Reyes', sessionType: 'Personal Training', enrollmentDate: '2026-05-10' },
  { id: 3, name: 'Carlos Mendoza', sessionType: 'Personal Training', enrollmentDate: '2026-04-22' },
  { id: 4, name: 'Ana Gonzales', sessionType: 'Personal Training', enrollmentDate: '2026-04-15' },
  { id: 5, name: 'Roberto Cruz', sessionType: 'Personal Training', enrollmentDate: '2026-03-30' },
];

export function ActiveClients() {
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [pendingDelete, setPendingDelete] = useState<Client | null>(null);

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    setClients(prev => prev.filter(c => c.id !== pendingDelete.id));
    setPendingDelete(null);
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Active Clients</h1>
        <p className="text-gray-600">View and manage your enrolled clients</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Client List</CardTitle>
        </CardHeader>
        <CardContent>
          {clients.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No records found</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client Name</TableHead>
                  <TableHead>Session Type</TableHead>
                  <TableHead>Enrollment Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.map(client => (
                  <TableRow key={client.id}>
                    <TableCell className="font-medium">{client.name}</TableCell>
                    <TableCell>{client.sessionType}</TableCell>
                    <TableCell>{client.enrollmentDate}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-[#CC0000] text-[#CC0000] hover:bg-red-50"
                        onClick={() => setPendingDelete(client)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!pendingDelete} onOpenChange={() => setPendingDelete(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Remove client?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600 py-2">
            Are you sure you want to remove{' '}
            <span className="font-semibold text-[#111111]">{pendingDelete?.name}</span>?
          </p>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button
              className="bg-[#CC0000] hover:bg-[#AA0000]"
              onClick={handleConfirmDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
