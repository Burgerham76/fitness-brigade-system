import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Calendar, Dumbbell } from 'lucide-react';
import { useNavigate } from 'react-router';

export function MemberDashboard() {
  const navigate = useNavigate();
  const daysRemaining = 45;
  const totalDays = 30;
  const progressValue = (daysRemaining / totalDays) * 100;

  return (
    <div className="p-8">
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#111111]">Welcome back, Juan dela Cruz</h1>
            </div>
            <Badge className="bg-green-500 text-white">Active</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Days Remaining</span>
              <span className="text-sm font-bold text-[#111111]">{daysRemaining} days</span>
            </div>
            <Progress value={progressValue} className="h-3" />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <p className="text-sm text-gray-600">Next Due Date</p>
              <p className="font-semibold text-[#111111] flex items-center gap-1 mt-1">
                <Calendar className="h-4 w-4 text-[#CC0000]" />
                July 15, 2026
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Membership Type</p>
              <p className="font-semibold text-[#111111] mt-1">Monthly</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Workout Program</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <Badge className="bg-[#CC0000] mb-2">Build Muscle</Badge>
              <p className="text-sm text-gray-600">Started: May 15, 2026</p>
            </div>
            <Dumbbell className="h-12 w-12 text-[#CC0000]" />
          </div>
          <Button
            className="w-full bg-[#CC0000] hover:bg-[#AA0000]"
            onClick={() => navigate('/workout')}
          >
            View Today's Workout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
