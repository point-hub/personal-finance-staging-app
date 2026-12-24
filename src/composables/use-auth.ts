import { computed,ref } from 'vue';

import type { IAuthUser } from '@/stores/auth.store';

import { signinApi } from '../api/administrator/auth/signin.api';
import { signoutApi } from '../api/administrator/auth/signout.api';
import { meApi } from '../api/administrator/users/me.api';

/**
 * Singleton state (shared across app)
 */
const user = ref<IAuthUser | null>(null);

/**
 * Auth composable
 */
export function useAuth() {
  const isAuthenticated = computed(() => !!user.value);

  const updateUser = (payload: IAuthUser | null) => {
    user.value = payload;
  };

  const signin = async (username: string, password: string) => {
    const response = await signinApi({
      username,
      password,
      remember_me: false,
    });
    updateUser(response);
    return response;
  };

  const me = async () => {
    try {
      const response = await meApi();
      updateUser(response);
      return response;
    } catch (err) {
      updateUser(null);
      throw err;
    }
  };

  const signout = async () => {
    await signoutApi();
    updateUser(null);
  };


  return {
    user,
    isAuthenticated,
    updateUser,
    signin,
    signout,
    me,
  };
}
