import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { CheckCircle, XCircle, AlertCircle, Clock, ExternalLink } from 'lucide-react';

const notifications = [
  {
    id: 1,
    type: 'success',
    title: 'Enrollment Accepted',
    message: 'Coach Ana accepted your enrollment request. Your session is every Monday morning, 9–10 AM.',
    contactLink: 'https://facebook.com/coachanafitness',
    trainerName: 'Coach Ana',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 2,
    type: 'warning',
    title: 'Membership Expiring Soon',
    message: 'Your membership expires in 3 days. Please renew to continue accessing the gym.',
    time: '1 day ago',
    unread: true,
  },
  {
    id: 3,
    type: 'success',
    title: 'Payment Verified',
    message: 'Your payment of ₱1,500 has been verified. Membership extended until July 15, 2026.',
    time: '2 days ago',
    unread: false,
  },
  {
    id: 4,
    type: 'error',
    title: 'Payment Rejected',
    message: 'Your payment submission was rejected. Please resubmit with a clear receipt.',
    time: '3 days ago',
    unread: false,
  },
];

const getIcon = (type: string) => {
  switch (type) {
    case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />;
    case 'error': return <XCircle className="h-5 w-5 text-red-500" />;
    case 'warning': return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    default: return <Clock className="h-5 w-5 text-gray-500" />;
  }
};

export function Notifications() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">Notifications</h1>
        <p className="text-gray-600">Stay updated with your gym activities</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notifications.map(notification => (
              <div
                key={notification.id}
                className={`flex items-start gap-4 p-4 rounded-lg border ${
                  notification.unread ? 'bg-red-50 border-red-200' : 'bg-white'
                }`}
              >
                <div className="mt-0.5">{getIcon(notification.type)}</div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-[#111111]">{notification.title}</h4>
                    {notification.unread && (
                      <Badge className="bg-[#CC0000] shrink-0">New</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{notification.message}</p>

                  {/* Trainer contact link — shown only on accepted enrollment notifications */}
                  {'contactLink' in notification && notification.contactLink && (
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-500 font-medium">
                        {notification.trainerName}'s contact:
                      </span>
                      <a
                        href={notification.contactLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#CC0000] hover:underline font-medium"
                      >
                        {notification.contactLink}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}

                  <p className="text-xs text-gray-500 mt-2">{notification.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
