<template>
  <div class="min-h-screen bg-gray-50">
    <Header />
    <main class="max-w-4xl mx-auto px-4 py-8">
      <NuxtPage />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '../composables/auth';

const { fetchCurrentUser } = useAuth();

onMounted(async () => {
  await fetchCurrentUser();
});
</script>
