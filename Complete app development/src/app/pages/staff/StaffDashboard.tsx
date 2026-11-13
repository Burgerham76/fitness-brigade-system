import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Users, UserCheck, AlertCircle, Clock } from 'lucide-react';

export function StaffDashboard() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const stats = [
    { title: 'Total Active Members', value: '248', icon: Users, color: 'text-[#CC0000]' },
    { title: "Today's Check-ins", value: '42', icon: UserCheck, color: 'text-[#CC0000]' },
    { title: 'Pending Payments', value: '12', icon: AlertCircle, color: 'text-[#CC0000]' },
    { title: 'Pending Enrollments', value: '8', icon: Clock, color: 'text-[#CC0000]' },
  ];

  const recentActivity = [
    { name: 'Juan dela Cruz', action: 'checked in', time: '9:02 AM' },
    { name: 'Maria Garcia', action: 'paid membership', time: '8:45 AM' },
    { name: 'Pedro Santos', action: 'enrolled with Coach Ana', time: '8:30 AM' },
    { name: 'Lisa Reyes', action: 'checked in', time: '8:15 AM' },
    { name: 'Carlos Mendoza', action: 'registered as new member', time: '8:00 AM' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Good morning, Maria Santos</h1>
        <p className="text-gray-600">{today}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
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
              <div key={index} className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0">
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
