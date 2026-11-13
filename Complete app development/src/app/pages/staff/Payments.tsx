import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Check, X, Image } from 'lucide-react';
import { toast } from 'sonner';

export function Payments() {
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  const payments = [
    { id: 1, memberName: 'Juan dela Cruz', amount: '₱1,500', dateSubmitted: '2026-06-01', status: 'pending' },
    { id: 2, memberName: 'Maria Garcia', amount: '₱1,500', dateSubmitted: '2026-06-01', status: 'pending' },
    { id: 3, memberName: 'Pedro Santos', amount: '₱1,500', dateSubmitted: '2026-05-31', status: 'verified' },
    { id: 4, memberName: 'Lisa Reyes', amount: '₱1,500', dateSubmitted: '2026-05-30', status: 'rejected' },
  ];

  const handleVerify = (memberName: string) => {
    toast.success(`Payment for ${memberName} verified successfully!`);
  };

  const handleReject = (memberName: string) => {
    toast.error(`Payment for ${memberName} rejected.`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-500';
      case 'rejected':
        return 'bg-red-500';
      case 'pending':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Payment Verification</h1>
        <p className="text-gray-600">Review and verify member payments</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member Name</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date Submitted</TableHead>
                <TableHead>Receipt</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{payment.memberName}</TableCell>
                  <TableCell>{payment.amount}</TableCell>
                  <TableCell>{payment.dateSubmitted}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedReceipt(`receipt-${payment.id}`)}
                    >
                      <Image className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Badge className={`${getStatusColor(payment.status)} text-white capitalize`}>
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {payment.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600"
                          onClick={() => handleVerify(payment.memberName)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(payment.memberName)}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedReceipt} onOpenChange={() => setSelectedReceipt(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Payment Receipt</DialogTitle>
          </DialogHeader>
          <div className="bg-gray-100 aspect-[3/4] flex items-center justify-center rounded">
            <div className="text-center text-gray-500">
              <Image className="h-16 w-16 mx-auto mb-2" />
              <p>Receipt Preview</p>
              <p className="text-sm">Screenshot of payment confirmation</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
