import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Button } from '../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download } from 'lucide-react';

export function Analytics() {
  const [dateRange, setDateRange] = useState('monthly');

  const registrationData = [
    { month: 'Jan', registrations: 25 },
    { month: 'Feb', registrations: 30 },
    { month: 'Mar', registrations: 28 },
    { month: 'Apr', registrations: 35 },
    { month: 'May', registrations: 38 },
    { month: 'Jun', registrations: 32 },
    { month: 'Jul', registrations: 40 },
    { month: 'Aug', registrations: 42 },
    { month: 'Sep', registrations: 38 },
    { month: 'Oct', registrations: 45 },
    { month: 'Nov', registrations: 48 },
    { month: 'Dec', registrations: 50 },
  ];

  const attendanceData = [
    { day: 'Mon', count: 65 },
    { day: 'Tue', count: 72 },
    { day: 'Wed', count: 68 },
    { day: 'Thu', count: 70 },
    { day: 'Fri', count: 75 },
    { day: 'Sat', count: 82 },
    { day: 'Sun', count: 60 },
  ];

  const trainerEnrollments = [
    { rank: 1, name: 'Coach Ana', type: 'Personal Training', enrollments: 45 },
    { rank: 2, name: 'Coach Mike', type: 'Taekwondo', enrollments: 38 },
    { rank: 3, name: 'Coach Sarah', type: 'Zumba', enrollments: 35 },
    { rank: 4, name: 'Coach John', type: 'Personal Training', enrollments: 28 },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111111]">Reports & Analytics</h1>
            <p className="text-gray-600">Analyze your gym's performance</p>
          </div>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>New Member Registrations (Last 12 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={registrationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="registrations" stroke="#CC0000" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance by Day of Week</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#CC0000" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Most Enrolled Trainers/Classes</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Rank</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Class Type</TableHead>
                  <TableHead className="text-right">Total Enrollments</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trainerEnrollments.map((item) => (
                  <TableRow key={item.rank}>
                    <TableCell className="font-bold text-[#CC0000]">{item.rank}</TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.type}</TableCell>
                    <TableCell className="text-right font-semibold">{item.enrollments}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
