import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  findByEmail(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  findById(id: string) {
    return this.userModel.findById(id).exec();
  }

  async create(data: Partial<User>): Promise<UserDocument> {
    const user = new this.userModel(data);
    // tenantId === own user id (global-plus-private multitenancy model)
    user.tenantId = user._id.toString();
    return user.save();
  }

  async markVerified(userId: string) {
    return this.userModel.findByIdAndUpdate(userId, {
      emailVerified: true,
      $unset: { emailVerificationTokenHash: 1, emailVerificationExpiresAt: 1 }
    }).exec();
  }

  async updatePassword(userId: string, passwordHash: string) {
    return this.userModel.findByIdAndUpdate(userId, { passwordHash }).exec();
  }
}
