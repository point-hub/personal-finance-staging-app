<script setup lang="ts"></script>

<template>
  <base-card class="max-w-xl">
    <div class="flex flex-col gap-6">
      <div>
        <h1 class="text-2xl">Verification Failed!</h1>
      </div>
      <div class="flex flex-col gap-4">
        <p>
          This verification code is invalid or has expired. Please request a new one.
        </p>
        <router-link to="/request-email-verification">
          <base-button color="primary" class="w-full">Request New Verification</base-button>
        </router-link>
      </div>
    </div>
  </base-card>
</template>
