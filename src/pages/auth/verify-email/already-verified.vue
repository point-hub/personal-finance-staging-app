<script setup lang="ts"></script>

<template>
  <base-card class="max-w-xl">
    <div class="flex flex-col gap-6">
      <div>
        <h1 class="text-2xl">Verification Failed!</h1>
      </div>
      <div class="flex flex-col gap-4">
        <p>
          Your email is already verified.
        </p>
        <router-link to="/signin">
          <base-button color="primary" class="w-full">Sign In</base-button>
        </router-link>
      </div>
    </div>
  </base-card>
</template>
