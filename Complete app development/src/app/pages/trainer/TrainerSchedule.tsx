import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';

export function TrainerSchedule() {
  const timeSlots = ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const [availability, setAvailability] = useState<Record<string, string[]>>({
    Monday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM'],
    Wednesday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM'],
    Friday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM'],
  });

  const toggleSlot = (day: string, time: string) => {
    setAvailability(prev => {
      const daySlots = prev[day] || [];
      const newDaySlots = daySlots.includes(time)
        ? daySlots.filter(t => t !== time)
        : [...daySlots, time];

      if (newDaySlots.length === 0) {
        const { [day]: removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [day]: newDaySlots };
    });
  };

  const isAvailable = (day: string, time: string) => {
    return availability[day]?.includes(time) || false;
  };

  const handleSave = () => {
    toast.success('Your weekly availability has been saved!');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Set Weekly Availability</h1>
        <p className="text-gray-600">Click time blocks to toggle availability</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Weekly Schedule</CardTitle>
            <Button className="bg-[#CC0000] hover:bg-[#AA0000]" onClick={handleSave}>
              Save Availability
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Your availability repeats every week automatically.
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 bg-gray-50 font-semibold text-left">Time</th>
                  {days.map(day => (
                    <th key={day} className="border p-2 bg-gray-50 font-semibold text-center min-w-24">
                      {day.slice(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map(time => (
                  <tr key={time}>
                    <td className="border p-2 font-medium bg-gray-50">{time}</td>
                    {days.map(day => {
                      const available = isAvailable(day, time);
                      return (
                        <td key={`${day}-${time}`} className="border p-0">
                          <button
                            onClick={() => toggleSlot(day, time)}
                            className={`w-full h-12 transition-colors ${
                              available
                                ? 'bg-[#CC0000] hover:bg-[#AA0000] text-white'
                                : 'bg-white hover:bg-gray-100'
                            }`}
                          >
                            {available && '✓'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
