import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback } from '../../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { CheckCircle, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

const trainers = [
  { id: 1, name: 'Coach Ana', type: 'Personal Training', availability: 'Mon, Wed, Fri: 6AM-12PM', initials: 'CA' },
  { id: 2, name: 'Coach Mike', type: 'Taekwondo', availability: 'Tue, Thu, Sat: 9AM-5PM', initials: 'CM' },
  { id: 3, name: 'Coach Sarah', type: 'Zumba', availability: 'Mon-Fri: 5PM-8PM', initials: 'CS' },
  { id: 4, name: 'Coach John', type: 'Personal Training', availability: 'Mon, Wed, Fri: 2PM-8PM', initials: 'CJ' },
];

const TYPE_COLORS: Record<string, string> = {
  'Personal Training': 'bg-[#CC0000]',
  'Taekwondo': 'bg-blue-500',
  'Zumba': 'bg-green-500',
};

export function Enrollment() {
  const [selectedTrainer, setSelectedTrainer] = useState<typeof trainers[0] | null>(null);
  const [enrollmentData, setEnrollmentData] = useState({ preferredDay: '', preferredTime: '', notes: '' });

  // Mock: one accepted enrollment with a contact link surfaced
  const [acceptedEnrollments] = useState([
    {
      trainer: 'Coach Ana',
      type: 'Personal Training',
      schedule: 'Monday mornings, 9–10 AM',
      initials: 'CA',
      contactLink: 'https://facebook.com/coachanafitness',
    },
  ]);

  const handleSubmitEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Enrollment request submitted successfully!');
    setSelectedTrainer(null);
    setEnrollmentData({ preferredDay: '', preferredTime: '', notes: '' });
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Enroll with a Trainer</h1>
        <p className="text-gray-600">Choose a trainer or class to join</p>
      </div>

      {/* Active accepted enrollments */}
      {acceptedEnrollments.length > 0 && (
        <div className="mb-8">
          <h2 className="text-base font-semibold text-[#111111] mb-3">My Active Enrollments</h2>
          <div className="space-y-3">
            {acceptedEnrollments.map((enroll, i) => (
              <Card key={i} className="border-green-200 bg-green-50">
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-[#CC0000] text-white font-bold">
                        {enroll.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[#111111]">{enroll.trainer}</span>
                        <Badge className="bg-green-500 text-white text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Accepted
                        </Badge>
                        <Badge variant="outline" className="text-xs">{enroll.type}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{enroll.schedule}</p>
                      {enroll.contactLink && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-xs text-gray-500">Trainer contact:</span>
                          <a
                            href={enroll.contactLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#CC0000] hover:underline font-medium"
                          >
                            {enroll.contactLink}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Trainer cards */}
      <h2 className="text-base font-semibold text-[#111111] mb-4">Available Trainers</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainers.map(trainer => (
          <Card key={trainer.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-4 mb-2">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-[#CC0000] text-white text-lg">
                    {trainer.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-lg">{trainer.name}</CardTitle>
                  <Badge className={`${TYPE_COLORS[trainer.type] ?? 'bg-gray-500'} text-white mt-1`}>
                    {trainer.type}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">Weekly Availability</p>
                  <p className="text-sm text-[#111111]">{trainer.availability}</p>
                </div>
                <Button
                  className="w-full bg-[#CC0000] hover:bg-[#AA0000]"
                  onClick={() => setSelectedTrainer(trainer)}
                >
                  Request Enrollment
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedTrainer} onOpenChange={() => setSelectedTrainer(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enroll with {selectedTrainer?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitEnrollment} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="day">Preferred Day (Optional)</Label>
              <Input
                id="day"
                placeholder="e.g., Monday"
                value={enrollmentData.preferredDay}
                onChange={e => setEnrollmentData(prev => ({ ...prev, preferredDay: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Preferred Time (Optional)</Label>
              <Input
                id="time"
                placeholder="e.g., 9:00 AM"
                value={enrollmentData.preferredTime}
                onChange={e => setEnrollmentData(prev => ({ ...prev, preferredTime: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any specific requests or goals..."
                value={enrollmentData.notes}
                onChange={e => setEnrollmentData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>
            <Button type="submit" className="w-full bg-[#CC0000] hover:bg-[#AA0000]">
              Submit Request
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
