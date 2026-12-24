<script setup lang="ts">
defineProps<{
  email: string
}>();
</script>

<template>
  <base-card class="max-w-xl">
    <div class="flex flex-col gap-6">
      <div>
        <base-icon icon="i-fa-light:envelope-circle-check" class="text-[48px] mb-2"/>
        <h1 class="text-2xl">We've sent you a verification email. </h1>
      </div>

      <div class="text-sm flex flex-col gap-3">
        <p>Please check your inbox and click the <b>Verify Email</b> button to complete your registration. If you don't see the email, check your spam folder or wait a few minutes for it to arrive.</p>
      </div>

      <router-link to="/signin">
        <base-button color="primary" class="w-full">SIGNIN</base-button>
      </router-link>
    </div>
  </base-card>
</template>
