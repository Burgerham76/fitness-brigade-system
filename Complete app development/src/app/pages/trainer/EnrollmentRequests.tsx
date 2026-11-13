import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';

export function EnrollmentRequests() {
  const requests = [
    {
      id: 1,
      memberName: 'Juan dela Cruz',
      dateRequested: '2026-06-01',
      preferredSchedule: 'Monday mornings, 9-10 AM',
      notes: 'Looking to build muscle and improve strength'
    },
    {
      id: 2,
      memberName: 'Maria Garcia',
      dateRequested: '2026-06-01',
      preferredSchedule: 'Flexible, any weekday evening',
      notes: 'Beginner, first time working with a trainer'
    },
    {
      id: 3,
      memberName: 'Pedro Santos',
      dateRequested: '2026-05-31',
      preferredSchedule: 'Wednesday and Friday, 7-8 AM',
      notes: 'Training for a marathon, need cardio and endurance focus'
    },
  ];

  const handleAccept = (memberName: string) => {
    toast.success(`Request accepted. ${memberName} has been notified with your messaging link.`);
  };

  const handleReject = (memberName: string) => {
    toast.error(`Request rejected. ${memberName} has been notified.`);
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Enrollment Requests</h1>
        <p className="text-gray-600">Review and manage client enrollment requests</p>
      </div>

      <div className="space-y-4">
        {requests.map((request) => (
          <Card key={request.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{request.memberName}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Requested: {request.dateRequested}</p>
                </div>
                <Badge className="bg-yellow-500">Pending</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-gray-600">Preferred Schedule</p>
                  <p className="text-sm text-[#111111] mt-1">{request.preferredSchedule}</p>
                </div>

                {request.notes && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Notes</p>
                    <p className="text-sm text-[#111111] mt-1">{request.notes}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-3">
                  <Button
                    className="flex-1 bg-green-500 hover:bg-green-600"
                    onClick={() => handleAccept(request.memberName)}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 border-[#CC0000] text-[#CC0000] hover:bg-red-50"
                    onClick={() => handleReject(request.memberName)}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
