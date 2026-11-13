import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { DollarSign, Users, BarChart3, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router';

export function OwnerDashboard() {
  const navigate = useNavigate();

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Owner Dashboard</h1>
        <p className="text-gray-600">Overview of your gym's performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Revenue This Month</CardTitle>
            <DollarSign className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">₱372,500</div>
            <p className="text-sm text-green-600 mt-1">+12.5% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">New Registrations</CardTitle>
            <Users className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">32</div>
            <p className="text-sm text-gray-600 mt-1">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Active Members</CardTitle>
            <TrendingUp className="h-5 w-5 text-[#CC0000]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#111111]">248</div>
            <p className="text-sm text-green-600 mt-1">+8 this week</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button
              className="bg-[#CC0000] hover:bg-[#AA0000]"
              onClick={() => navigate('/analytics')}
            >
              <BarChart3 className="mr-2 h-5 w-5" />
              View Analytics
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/financials')}
            >
              <DollarSign className="mr-2 h-5 w-5" />
              View Financials
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
