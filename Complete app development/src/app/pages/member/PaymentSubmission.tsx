import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { QrCode, Upload } from 'lucide-react';
import { toast } from 'sonner';

export function PaymentSubmission() {
  const [formData, setFormData] = useState({
    amount: '',
    referenceNumber: '',
    receipt: null as File | null
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Payment submitted. Staff will verify within 24 hours.');
    setFormData({ amount: '', referenceNumber: '', receipt: null });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, receipt: e.target.files![0] }));
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Submit Payment</h1>
        <p className="text-gray-600">Pay your membership fee</p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Pay via E-Wallet</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-4">
              <div className="w-64 h-64 bg-gray-100 rounded flex items-center justify-center border-2 border-dashed">
                <div className="text-center">
                  <QrCode className="h-24 w-24 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">GCash / Maya QR Code</p>
                  <p className="text-xs text-gray-500 mt-1">Scan to pay</p>
                </div>
              </div>
              <div className="text-center space-y-1">
                <p className="font-semibold text-[#111111]">Fitness Brigade</p>
                <p className="text-sm text-gray-600">GCash: 0917-123-4567</p>
                <p className="text-sm text-gray-600">Maya: 0917-123-4567</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Step 2: Upload Receipt</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount Paid (₱)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="1500"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference">Reference Number</Label>
                <Input
                  id="reference"
                  placeholder="Enter transaction reference number"
                  value={formData.referenceNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, referenceNumber: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="receipt">Receipt Screenshot</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    id="receipt"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="receipt" className="cursor-pointer">
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      {formData.receipt ? formData.receipt.name : 'Click to upload or drag and drop'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                  </label>
                </div>
              </div>

              <Button type="submit" className="w-full bg-[#CC0000] hover:bg-[#AA0000]">
                Submit Payment
              </Button>

              <p className="text-sm text-gray-600 text-center">
                Payment submitted. Staff will verify within 24 hours.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
