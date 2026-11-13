import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Users, Clock, AlertCircle } from 'lucide-react';

export function TrainerDashboard() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Trainer Dashboard</h1>
        <p className="text-gray-600">Welcome back, Coach Ana</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Active Clients
            </CardTitle>
            <Users className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">18</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Pending Requests
            </CardTitle>
            <AlertCircle className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">5</div>
            <div className="mt-1">
              <span className="inline-block px-2 py-1 rounded-full bg-[#CC0000] text-white text-xs font-semibold">
                New
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Today's Available Slots
            </CardTitle>
            <Clock className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">6</div>
            <p className="text-sm text-gray-600 mt-1">6AM-12PM</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-700">
            <p>• You have 5 pending enrollment requests waiting for your review</p>
            <p>• 18 active clients are enrolled in your personal training program</p>
            <p>• Your schedule for this week is set: Mon, Wed, Fri (6AM-12PM)</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
