import connectDB from '@/lib/mongodb';
import Subscriber from '@/models/Subscriber';

interface Subscriber {
  email: string;
  firstName: string;
  lastName: string;
  interests: string[];
}

export class SubscriberService {
  constructor() {
    connectDB();
  }

  async getSubscriberByEmail(email: string): Promise<Subscriber | null> {
    const subscriber = await Subscriber.findOne({
      email: email.toLowerCase(),
    });
    return subscriber;
  }
}
