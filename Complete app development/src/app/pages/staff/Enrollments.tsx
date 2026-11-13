import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';

export function Enrollments() {
  const enrollments = [
    { id: 1, memberName: 'Juan dela Cruz', trainerClass: 'Coach Ana - Personal Training', dateSubmitted: '2026-06-01', status: 'pending' },
    { id: 2, memberName: 'Maria Garcia', trainerClass: 'Coach Mike - Taekwondo', dateSubmitted: '2026-06-01', status: 'accepted' },
    { id: 3, memberName: 'Pedro Santos', trainerClass: 'Coach Sarah - Zumba', dateSubmitted: '2026-05-31', status: 'pending' },
    { id: 4, memberName: 'Lisa Reyes', trainerClass: 'Coach Ana - Personal Training', dateSubmitted: '2026-05-30', status: 'accepted' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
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
        <h1 className="text-2xl font-bold text-[#111111]">Enrollment Requests</h1>
        <p className="text-gray-600">View-only: Trainers handle acceptance/rejection</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Enrollment Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member Name</TableHead>
                <TableHead>Trainer / Class Requested</TableHead>
                <TableHead>Date Submitted</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.map((enrollment) => (
                <TableRow key={enrollment.id}>
                  <TableCell className="font-medium">{enrollment.memberName}</TableCell>
                  <TableCell>{enrollment.trainerClass}</TableCell>
                  <TableCell>{enrollment.dateSubmitted}</TableCell>
                  <TableCell>
                    <Badge className={`${getStatusColor(enrollment.status)} text-white capitalize`}>
                      {enrollment.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
