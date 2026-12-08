import bcrypt from 'bcryptjs';
import { User } from '../models/User';

const defaultUsers = [
  {
    name: 'Admin User',
    email: 'admin@shopphere.com',
    password: 'admin123',
    role: 'admin' as const,
  },
  {
    name: 'Demo Customer',
    email: 'customer@shopphere.com',
    password: 'customer123',
    role: 'customer' as const,
  },
];

export async function seedDefaultUsers(): Promise<void> {
  for (const userSeed of defaultUsers) {
    const existingUser = await User.findOne({ email: userSeed.email.toLowerCase() });

    if (!existingUser) {
      await User.create({
        name: userSeed.name,
        email: userSeed.email.toLowerCase(),
        passwordHash: await bcrypt.hash(userSeed.password, 10),
        role: userSeed.role,
      });
    }
  }
}
