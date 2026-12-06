import { UserModel } from '../../../shared';

export interface RegisterUserModel {
  user: UserModel;
  access_token: string;
  refresh_token: string;
}
