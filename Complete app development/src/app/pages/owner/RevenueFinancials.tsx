import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Download, DollarSign, CreditCard, TrendingUp, FileText } from 'lucide-react';

const MONTHLY_PAYMENTS = [
  { member: 'Juan dela Cruz', amount: 1500, date: '2026-09-25', method: 'GCash', status: 'Confirmed' },
  { member: 'Maria Garcia', amount: 500, date: '2026-09-24', method: 'Cash', status: 'Confirmed' },
  { member: 'Pedro Santos', amount: 1500, date: '2026-09-22', method: 'GCash', status: 'Confirmed' },
  { member: 'Lisa Reyes', amount: 1500, date: '2026-09-20', method: 'GCash', status: 'Confirmed' },
  { member: 'Carlos Mendoza', amount: 500, date: '2026-09-18', method: 'Cash', status: 'Confirmed' },
  { member: 'Ana Bautista', amount: 1500, date: '2026-09-15', method: 'GCash', status: 'Confirmed' },
  { member: 'Ramon Torres', amount: 1500, date: '2026-09-10', method: 'Cash', status: 'Confirmed' },
  { member: 'Sofia Villanueva', amount: 1500, date: '2026-09-05', method: 'GCash', status: 'Confirmed' },
];

const YEARLY_PAYMENTS = [
  ...MONTHLY_PAYMENTS,
  { member: 'Juan dela Cruz', amount: 1500, date: '2026-08-25', method: 'GCash', status: 'Confirmed' },
  { member: 'Maria Garcia', amount: 500, date: '2026-08-22', method: 'Cash', status: 'Confirmed' },
  { member: 'Pedro Santos', amount: 1500, date: '2026-08-18', method: 'GCash', status: 'Confirmed' },
  { member: 'Carlos Mendoza', amount: 1500, date: '2026-07-28', method: 'GCash', status: 'Confirmed' },
  { member: 'Lisa Reyes', amount: 1500, date: '2026-07-15', method: 'Cash', status: 'Confirmed' },
  { member: 'Ana Bautista', amount: 1500, date: '2026-06-30', method: 'GCash', status: 'Confirmed' },
  { member: 'Ramon Torres', amount: 500, date: '2026-06-12', method: 'Cash', status: 'Confirmed' },
  { member: 'Sofia Villanueva', amount: 1500, date: '2026-05-20', method: 'GCash', status: 'Confirmed' },
  { member: 'Jose Aquino', amount: 1500, date: '2026-05-05', method: 'GCash', status: 'Confirmed' },
  { member: 'Luz Fernandez', amount: 500, date: '2026-04-18', method: 'Cash', status: 'Confirmed' },
  { member: 'Marco Reyes', amount: 1500, date: '2026-03-30', method: 'GCash', status: 'Confirmed' },
  { member: 'Carla Navarro', amount: 1500, date: '2026-02-14', method: 'GCash', status: 'Confirmed' },
  { member: 'Anton dela Cruz', amount: 500, date: '2026-01-22', method: 'Cash', status: 'Confirmed' },
];

export function RevenueFinancials() {
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');

  const payments = period === 'monthly' ? MONTHLY_PAYMENTS : YEARLY_PAYMENTS;
  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalPayments = payments.length;
  const avgPayment = totalPayments > 0 ? Math.round(totalRevenue / totalPayments) : 0;

  const periodLabel = period === 'monthly' ? 'September 2026' : 'Year 2026';

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111111]">Revenue & Financials</h1>
          <p className="text-gray-600">Financial performance for {periodLabel}</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Download CSV
        </Button>
      </div>

      {/* Period toggle */}
      <div className="mb-6 inline-flex rounded-lg border border-gray-200 bg-white p-1">
        <button
          onClick={() => setPeriod('monthly')}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
            period === 'monthly'
              ? 'bg-[#CC0000] text-white'
              : 'text-gray-600 hover:text-[#111111]'
          }`}
        >
          Monthly
        </button>
        <button
          onClick={() => setPeriod('yearly')}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
            period === 'yearly'
              ? 'bg-[#CC0000] text-white'
              : 'text-gray-600 hover:text-[#111111]'
          }`}
        >
          Yearly
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
            <DollarSign className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">
              ₱{totalRevenue.toLocaleString()}
            </div>
            <p className="text-sm text-gray-500 mt-1">{periodLabel}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Confirmed Payments</CardTitle>
            <CreditCard className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">{totalPayments}</div>
            <p className="text-sm text-gray-500 mt-1">All verified</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Average Payment Value</CardTitle>
            <TrendingUp className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">₱{avgPayment.toLocaleString()}</div>
            <p className="text-sm text-gray-500 mt-1">Per transaction</p>
          </CardContent>
        </Card>
      </div>

      {/* Payments table */}
      <Card>
        <CardHeader>
          <CardTitle>Confirmed Payments</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <FileText className="h-12 w-12 mb-3 opacity-40" />
              <p className="text-sm">No financial records available for this period.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member Name</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date Verified</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium text-[#111111]">{payment.member}</TableCell>
                    <TableCell className="font-semibold">₱{payment.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-gray-600">{payment.date}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={payment.method === 'GCash' ? 'border-blue-300 text-blue-700' : 'border-gray-300 text-gray-600'}
                      >
                        {payment.method}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-green-500 text-white">{payment.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
