import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { refreshTokenApi } from '@/api/administrator/auth/refresh-token.api';
import { signinApi } from '@/api/administrator/auth/signin.api';
import { signoutApi } from '@/api/administrator/auth/signout.api';
import { meApi } from '@/api/administrator/users/me.api';
import { resetAbly } from '@/plugins/ably';

export interface IAuthUser {
  _id?: string
  username?: string
  name?: string
  email?: string
  role?: {
    _id?: string
    name?: string
    permissions?: string[]
  }
}

export const useAuthStore = defineStore('auth-store', () => {
  const authUser = ref<IAuthUser>();

  const isAuthenticated = computed(() => !!authUser.value);

  const signin = async (username: string, password: string, remember_me = false) => {
    const response = await signinApi({
      username,
      password,
      remember_me,
    });

    authUser.value = response;
  };

  const signout = async () => {
    try {
      await signoutApi();
    } finally {
      authUser.value = undefined;
      resetAbly();
    }
  };

  const reauthenticate = async () => {
    const response = await meApi();

    authUser.value = response;
  };

  const refreshToken = async () => {
    const response = await refreshTokenApi();

    authUser.value = response;
  };

  const hasRole = (name: string) => {
    return authUser.value?.role?.name === name;
  };

  const hasPermission = (name: string) => {
    return authUser.value?.role?.permissions?.includes(name);
  };

  const hasPermissions = (permissions: string[]) => {
    const userPermissions = authUser.value?.role?.permissions ?? [];
    return permissions.every(p => userPermissions.includes(p));
  };

  return {
    authUser,
    signin,
    signout,
    reauthenticate,
    refreshToken,
    isAuthenticated,
    hasRole,
    hasPermission,
    hasPermissions,
  };
});
