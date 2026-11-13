import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Users, UserCheck, AlertCircle, Clock, UserCog } from 'lucide-react';
import { useNavigate } from 'react-router';

const stats = [
  { title: 'Total Active Members', value: '248', icon: Users },
  { title: "Today's Check-ins", value: '42', icon: UserCheck },
  { title: 'Pending Payments', value: '12', icon: AlertCircle },
  { title: 'Pending Enrollments', value: '8', icon: Clock },
  { title: 'Total Staff Accounts', value: '12', icon: UserCog },
];

const recentActivity = [
  { name: 'Juan dela Cruz', action: 'checked in', time: '9:02 AM' },
  { name: 'Maria Garcia', action: 'paid membership', time: '8:45 AM' },
  { name: 'Pedro Santos', action: 'enrolled with Coach Ana', time: '8:30 AM' },
  { name: 'Lisa Reyes', action: 'checked in', time: '8:15 AM' },
  { name: 'Carlos Mendoza', action: 'registered as new member', time: '8:00 AM' },
];

export function AdminDashboard() {
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111111]">Good morning, Admin</h1>
          <p className="text-gray-600">{today}</p>
        </div>
        <Button
          className="bg-[#CC0000] hover:bg-[#AA0000]"
          onClick={() => navigate('/staff-accounts')}
        >
          <UserCog className="mr-2 h-5 w-5" />
          Create Staff Account
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-8">
        {stats.map(stat => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 leading-snug">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-5 w-5 text-[#CC0000] shrink-0" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#111111]">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div
                key={index}
                className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0"
              >
                <div>
                  <p className="font-medium text-[#111111]">{activity.name}</p>
                  <p className="text-sm text-gray-600">{activity.action}</p>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
