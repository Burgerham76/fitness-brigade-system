import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Textarea } from '../../components/ui/textarea';
import { Slider } from '../../components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Check, Loader2, Download } from 'lucide-react';
import { toast } from 'sonner';

export function AIWorkout() {
  const [step, setStep] = useState<'form' | 'loading' | 'program'>('form');
  const [formData, setFormData] = useState({
    age: '',
    sex: 'male',
    height: '',
    weight: '',
    experience: 'beginner',
    daysPerWeek: 3,
    sessionDuration: 60,
    goals: [] as string[],
    injuries: '',
    avoid: ''
  });

  const goalOptions = [
    'Lose Weight / Fat Loss',
    'Build Muscle / Hypertrophy',
    'Improve Strength',
    'Improve Endurance / Cardio',
    'Improve Flexibility / Mobility',
    'General Fitness / Stay Active'
  ];

  const calculateBMI = () => {
    if (formData.height && formData.weight) {
      const heightInM = parseFloat(formData.height) / 100;
      const weightInKg = parseFloat(formData.weight);
      const bmi = weightInKg / (heightInM * heightInM);
      if (bmi < 18.5) return { value: bmi.toFixed(1), category: 'Underweight' };
      if (bmi < 25) return { value: bmi.toFixed(1), category: 'Normal' };
      if (bmi < 30) return { value: bmi.toFixed(1), category: 'Overweight' };
      return { value: bmi.toFixed(1), category: 'Obese' };
    }
    return null;
  };

  const bmi = calculateBMI();

  const toggleGoal = (goal: string) => {
    setFormData(prev => {
      const goals = prev.goals.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : prev.goals.length < 2
        ? [...prev.goals, goal]
        : prev.goals;
      return { ...prev, goals };
    });
  };

  const handleGenerateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('loading');
    setTimeout(() => {
      setStep('program');
    }, 2000);
  };

  const workoutProgram = [
    {
      day: 'Monday',
      focus: 'Push Day',
      exercises: [
        { name: 'Barbell Bench Press', sets: 4, reps: '8-10 reps', rest: '90 sec' },
        { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12 reps', rest: '60 sec' },
        { name: 'Shoulder Press', sets: 3, reps: '10-12 reps', rest: '60 sec' },
        { name: 'Tricep Dips', sets: 3, reps: '12-15 reps', rest: '45 sec' },
      ]
    },
    {
      day: 'Tuesday',
      focus: 'Pull Day',
      exercises: [
        { name: 'Deadlifts', sets: 4, reps: '6-8 reps', rest: '120 sec' },
        { name: 'Pull-ups', sets: 3, reps: '8-10 reps', rest: '90 sec' },
        { name: 'Barbell Rows', sets: 3, reps: '10-12 reps', rest: '60 sec' },
        { name: 'Bicep Curls', sets: 3, reps: '12-15 reps', rest: '45 sec' },
      ]
    },
    {
      day: 'Wednesday',
      focus: 'Active Rest / Stretching',
      exercises: []
    },
    {
      day: 'Thursday',
      focus: 'Legs Day',
      exercises: [
        { name: 'Squats', sets: 4, reps: '8-10 reps', rest: '90 sec' },
        { name: 'Leg Press', sets: 3, reps: '12-15 reps', rest: '60 sec' },
        { name: 'Romanian Deadlifts', sets: 3, reps: '10-12 reps', rest: '60 sec' },
        { name: 'Calf Raises', sets: 3, reps: '15-20 reps', rest: '45 sec' },
      ]
    },
  ];

  if (step === 'loading') {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <Loader2 className="h-16 w-16 mx-auto text-[#CC0000] animate-spin" />
            <h3 className="text-xl font-bold text-[#111111]">Generating Your Program...</h3>
            <p className="text-gray-600">AI is creating your personalized workout plan</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'program') {
    return (
      <div className="p-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#111111]">Your Personalized Workout Program</h1>
              <p className="text-gray-600">AI-generated based on your fitness assessment</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('form')}>
                Regenerate
              </Button>
              <Button className="bg-[#CC0000] hover:bg-[#AA0000]" onClick={() => toast.success('Program saved to your dashboard!')}>
                Save Program
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mb-6">
          <Badge className="bg-[#CC0000]">{formData.goals[0]}</Badge>
          <Badge variant="outline">{formData.experience}</Badge>
          <Badge variant="outline">{formData.daysPerWeek} days/week</Badge>
          <Badge variant="outline">{formData.sessionDuration} mins</Badge>
        </div>

        <div className="space-y-4">
          {workoutProgram.map((day, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {day.day} — {day.focus}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {day.exercises.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Exercise</TableHead>
                        <TableHead className="text-center">Sets</TableHead>
                        <TableHead className="text-center">Reps / Duration</TableHead>
                        <TableHead className="text-center">Rest</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {day.exercises.map((exercise, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{exercise.name}</TableCell>
                          <TableCell className="text-center">{exercise.sets}</TableCell>
                          <TableCell className="text-center">{exercise.reps}</TableCell>
                          <TableCell className="text-center">{exercise.rest}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-gray-500 text-center py-4">Light stretching, walking, or yoga</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Tips for Success</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Stay hydrated - drink at least 2-3 liters of water daily</li>
              <li>• Progressive overload - gradually increase weight or reps each week</li>
              <li>• Get 7-9 hours of sleep for optimal recovery</li>
              <li>• Nutrition is key - eat enough protein (1.6-2.2g per kg bodyweight)</li>
            </ul>
          </CardContent>
        </Card>

        <div className="flex gap-4 mt-6">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download as PDF
          </Button>
          <Button className="bg-[#CC0000] hover:bg-[#AA0000]">
            Start This Program
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">AI Workout Program Generator</h1>
        <p className="text-gray-600">Complete your fitness assessment</p>
      </div>

      <Card className="max-w-3xl mx-auto">
        <CardContent className="pt-6">
          <form onSubmit={handleGenerateProgram} className="space-y-8">
            <div className="space-y-4">
              <h3 className="font-semibold text-[#111111] border-b pb-2">Personal Info</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Biological Sex</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={formData.sex === 'male' ? 'default' : 'outline'}
                      className={formData.sex === 'male' ? 'bg-[#CC0000] hover:bg-[#AA0000]' : ''}
                      onClick={() => setFormData(prev => ({ ...prev, sex: 'male' }))}
                    >
                      Male
                    </Button>
                    <Button
                      type="button"
                      variant={formData.sex === 'female' ? 'default' : 'outline'}
                      className={formData.sex === 'female' ? 'bg-[#CC0000] hover:bg-[#AA0000]' : ''}
                      onClick={() => setFormData(prev => ({ ...prev, sex: 'female' }))}
                    >
                      Female
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={formData.height}
                    onChange={(e) => setFormData(prev => ({ ...prev, height: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                    required
                  />
                </div>
              </div>

              {bmi && (
                <div className="bg-gray-50 p-3 rounded">
                  <Label>BMI</Label>
                  <p className="text-lg font-bold text-[#111111]">{bmi.value} - {bmi.category}</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-[#111111] border-b pb-2">Fitness Background</h3>

              <div className="space-y-2">
                <Label>Training Experience</Label>
                <div className="grid grid-cols-3 gap-3">
                  {['beginner', 'intermediate', 'advanced'].map((level) => (
                    <Card
                      key={level}
                      className={`cursor-pointer ${formData.experience === level ? 'border-[#CC0000] border-2' : ''}`}
                      onClick={() => setFormData(prev => ({ ...prev, experience: level }))}
                    >
                      <CardContent className="pt-4 text-center">
                        <p className="font-semibold capitalize">{level}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Days Available to Train per Week: {formData.daysPerWeek}</Label>
                <Slider
                  value={[formData.daysPerWeek]}
                  onValueChange={([value]) => setFormData(prev => ({ ...prev, daysPerWeek: value }))}
                  min={1}
                  max={7}
                  step={1}
                />
              </div>

              <div className="space-y-2">
                <Label>Session Duration (minutes)</Label>
                <div className="grid grid-cols-4 gap-3">
                  {[30, 45, 60, 90].map((duration) => (
                    <Card
                      key={duration}
                      className={`cursor-pointer ${formData.sessionDuration === duration ? 'border-[#CC0000] border-2' : ''}`}
                      onClick={() => setFormData(prev => ({ ...prev, sessionDuration: duration }))}
                    >
                      <CardContent className="pt-4 text-center">
                        <p className="font-semibold">{duration}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded">
                <Label>Equipment Access</Label>
                <Badge className="bg-green-500 mt-1">Full Gym — Fitness Brigade Member</Badge>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-[#111111] border-b pb-2">Fitness Goals (Select up to 2)</h3>

              <div className="grid grid-cols-2 gap-3">
                {goalOptions.map((goal) => (
                  <Card
                    key={goal}
                    className={`cursor-pointer ${formData.goals.includes(goal) ? 'border-[#CC0000] border-2 bg-red-50' : ''}`}
                    onClick={() => toggleGoal(goal)}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{goal}</p>
                        {formData.goals.includes(goal) && (
                          <Check className="h-5 w-5 text-[#CC0000]" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-[#111111] border-b pb-2">Health Considerations (Optional)</h3>

              <div className="space-y-2">
                <Label htmlFor="injuries">Any injuries or limitations?</Label>
                <Textarea
                  id="injuries"
                  value={formData.injuries}
                  onChange={(e) => setFormData(prev => ({ ...prev, injuries: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="avoid">Exercises to avoid?</Label>
                <Textarea
                  id="avoid"
                  value={formData.avoid}
                  onChange={(e) => setFormData(prev => ({ ...prev, avoid: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>

            <Button type="submit" className="w-full bg-[#CC0000] hover:bg-[#AA0000] h-12 text-lg">
              Generate My Program
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
