<template>
  <UModal v-model="isOpen" title="">
    <div class="space-y-6">
      <div class="flex border-b">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="flex-1 py-3 text-center font-medium transition-colors"
          :class="[
            activeTab === tab.key
              ? 'border-b-2 border-primary text-primary'
              : 'text-gray-500 hover:text-gray-700',
          ]"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="activeTab === 'register'" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">昵称</label>
            <UInput v-model="form.nickname" placeholder="请输入昵称" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
          <UInput v-model="form.username" placeholder="请输入用户名" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
          <UInput v-model="form.password" type="password" placeholder="请输入密码" />
        </div>

        <div v-if="error" class="text-red-500 text-sm">
          {{ error }}
        </div>

        <UButton type="submit" class="w-full" :loading="loading">
          {{ activeTab === 'login' ? '登录' : '注册' }}
        </UButton>
      </form>
    </div>
  </UModal>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useAuth } from '../../composables/auth';

const isOpen = defineModel<boolean>('open', { default: false });

const { login, register } = useAuth();

const activeTab = ref<'login' | 'register'>('login');
const loading = ref(false);
const error = ref('');

const form = reactive({
  username: '',
  password: '',
  nickname: '',
});

const tabs = [
  { key: 'login', label: '登录' },
  { key: 'register', label: '注册' },
];

const handleSubmit = async () => {
  error.value = '';
  loading.value = true;

  try {
    if (activeTab.value === 'login') {
      await login(form.username, form.password);
      toast('登录成功', { type: 'success' });
    } else {
      await register(form.username, form.password, form.nickname);
      toast('注册成功，请登录', { type: 'success' });
      activeTab.value = 'login';
    }

    if (activeTab.value === 'login') {
      isOpen.value = false;
      resetForm();
    }
  } catch (e: any) {
    error.value = e.message || '操作失败';
  } finally {
    loading.value = false;
  }
};

const resetForm = () => {
  form.username = '';
  form.password = '';
  form.nickname = '';
  error.value = '';
};

watch(isOpen, (val) => {
  if (!val) {
    resetForm();
  }
});
</script>
