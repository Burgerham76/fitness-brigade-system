import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';

export function TrainerSchedules() {
  const [trainerFilter, setTrainerFilter] = useState('all');
  const [classTypeFilter, setClassTypeFilter] = useState('all');

  const timeSlots = ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const trainers = [
    { id: 1, name: 'Coach Ana', color: 'bg-red-500', type: 'Personal Training' },
    { id: 2, name: 'Coach Mike', color: 'bg-blue-500', type: 'Taekwondo' },
    { id: 3, name: 'Coach Sarah', color: 'bg-green-500', type: 'Zumba' },
    { id: 4, name: 'Coach John', color: 'bg-purple-500', type: 'Personal Training' },
  ];

  const schedules: Record<string, Array<{ time: string; trainerId: number }>> = {
    Monday: [
      { time: '6AM', trainerId: 1 },
      { time: '7AM', trainerId: 1 },
      { time: '9AM', trainerId: 2 },
      { time: '5PM', trainerId: 3 },
    ],
    Tuesday: [
      { time: '8AM', trainerId: 4 },
      { time: '10AM', trainerId: 2 },
      { time: '6PM', trainerId: 3 },
    ],
    Wednesday: [
      { time: '6AM', trainerId: 1 },
      { time: '3PM', trainerId: 2 },
      { time: '5PM', trainerId: 4 },
    ],
    Thursday: [
      { time: '7AM', trainerId: 3 },
      { time: '9AM', trainerId: 1 },
      { time: '4PM', trainerId: 2 },
    ],
    Friday: [
      { time: '6AM', trainerId: 4 },
      { time: '8AM', trainerId: 3 },
      { time: '2PM', trainerId: 1 },
    ],
    Saturday: [
      { time: '7AM', trainerId: 2 },
      { time: '9AM', trainerId: 3 },
      { time: '11AM', trainerId: 4 },
    ],
    Sunday: [
      { time: '8AM', trainerId: 1 },
      { time: '10AM', trainerId: 2 },
    ],
  };

  const getTrainerForSlot = (day: string, time: string) => {
    const daySchedules = schedules[day] || [];
    const slot = daySchedules.find(s => s.time === time);
    if (slot) {
      return trainers.find(t => t.id === slot.trainerId);
    }
    return null;
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Trainer & Instructor Schedules</h1>
        <p className="text-gray-600">View all trainer availability</p>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <Select value={trainerFilter} onValueChange={setTrainerFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by trainer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Trainers</SelectItem>
                {trainers.map(trainer => (
                  <SelectItem key={trainer.id} value={trainer.name}>{trainer.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={classTypeFilter} onValueChange={setClassTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="personal">Personal Training</SelectItem>
                <SelectItem value="taekwondo">Taekwondo</SelectItem>
                <SelectItem value="zumba">Zumba</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 bg-gray-50 font-semibold text-left">Time</th>
                  {days.map(day => (
                    <th key={day} className="border p-2 bg-gray-50 font-semibold text-center min-w-32">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map(time => (
                  <tr key={time}>
                    <td className="border p-2 font-medium bg-gray-50">{time}</td>
                    {days.map(day => {
                      const trainer = getTrainerForSlot(day, time);
                      return (
                        <td key={`${day}-${time}`} className="border p-2">
                          {trainer && (
                            <div className={`${trainer.color} text-white text-xs p-2 rounded text-center font-medium`}>
                              {trainer.name}
                              <div className="text-[10px] mt-1 opacity-90">{trainer.type}</div>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 pt-6 border-t">
            <h4 className="font-semibold mb-3 text-[#111111]">Legend</h4>
            <div className="flex flex-wrap gap-3">
              {trainers.map(trainer => (
                <div key={trainer.id} className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded ${trainer.color}`}></div>
                  <span className="text-sm">{trainer.name} - {trainer.type}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
