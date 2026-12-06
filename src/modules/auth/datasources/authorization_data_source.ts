import {
  HttpError,
  InvalidCredentialsError,
  InvalidUserRoleError,
  UserModel,
  RegisterDTO,
  Role,
  apiRequest,
  queryClient,
  LoginDTO,
} from '../../../shared';

import { RegisterUserModel } from '../models/register_user_model';

export async function register(user: RegisterDTO): Promise<RegisterUserModel> {
  return apiRequest<RegisterUserModel>('/register', {
    method: 'POST',
    body: JSON.stringify({ ...user }),
  });
}

export async function auth(user: LoginDTO, role: Role): Promise<RegisterUserModel> {
  let data: RegisterUserModel;
  try {
    data = await apiRequest<RegisterUserModel>('/login', {
      method: 'POST',
      body: JSON.stringify({
        email: user.email,
        password: user.password,
      }),
    });
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) {
      throw new InvalidCredentialsError();
    }
    throw error;
  }

  if (data.user.role !== role) {
    throw new InvalidUserRoleError();
  }

  return data;
}

export function authMe(token: string): Promise<UserModel | null> {
  return queryClient.query({
    queryKey: ['authMe', token],
    queryFn: () =>
      apiRequest<UserModel | null>('/auth_me', {
        headers: { Authorization: `Bearer ${token}` },
      }),
  });
}

export function Logout(refreshToken: string, accessToken: string): Promise<unknown> {
  return apiRequest<unknown>('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ refresh_token: refreshToken }),
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });
}
