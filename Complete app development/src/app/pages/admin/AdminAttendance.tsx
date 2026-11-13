import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback } from '../../components/ui/avatar';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface CheckinRecord {
  name: string;
  time: string;
  status: string;
}

export function AdminAttendance() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [todayCheckins, setTodayCheckins] = useState<CheckinRecord[]>([
    { name: 'Juan dela Cruz', time: '9:02 AM', status: 'active' },
    { name: 'Lisa Reyes', time: '8:15 AM', status: 'active' },
    { name: 'Maria Garcia', time: '7:45 AM', status: 'active' },
    { name: 'Pedro Santos', time: '7:30 AM', status: 'active' },
  ]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setSelectedMember({
        id: 'M001',
        name: 'Juan dela Cruz',
        type: 'Monthly',
        status: 'active'
      });
    }
  };

  const handleCheckIn = () => {
    if (!selectedMember) return;
    const now = format(new Date(), 'h:mm a');
    setTodayCheckins(prev => [
      { name: selectedMember.name, time: now, status: 'active' },
      ...prev,
    ]);
    toast.success(`${selectedMember.name} checked in successfully!`);
    setSelectedMember(null);
    setSearchQuery('');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Attendance Logging</h1>
        <p className="text-gray-600">Check in members</p>
      </div>

      <div className="grid gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Search Member</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search by name or Member ID"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10 text-lg h-12"
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch} className="bg-[#CC0000] hover:bg-[#AA0000]">
                Search
              </Button>
            </div>

            {selectedMember && (
              <Card className="bg-[#F5F5F5]">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <Avatar className="h-16 w-16">
                      <AvatarFallback className="bg-[#CC0000] text-white text-xl">
                        {selectedMember.name.split(' ').map((n: string) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-[#111111]">{selectedMember.name}</h3>
                      <p className="text-gray-600">{selectedMember.id}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge className="bg-green-500 text-white">{selectedMember.status}</Badge>
                        <Badge variant="outline">{selectedMember.type}</Badge>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={handleCheckIn}
                    className="w-full bg-[#CC0000] hover:bg-[#AA0000] h-12 text-lg"
                  >
                    Check In
                  </Button>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Check-ins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todayCheckins.map((checkin, index) => (
                <div key={index} className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-[#CC0000] text-white">
                        {checkin.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-[#111111]">{checkin.name}</p>
                      <p className="text-sm text-gray-600">{checkin.time}</p>
                    </div>
                  </div>
                  <Badge className="bg-green-500 text-white">{checkin.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
