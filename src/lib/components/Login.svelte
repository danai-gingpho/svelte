<script lang="ts">
  import { api } from '../api';
  export let onLogin: (user: any) => void;

  let username = '';
  let password = '';
  let error = '';
  let loading = false;

  async function handleSubmit() {
    loading = true;
    error = '';
    try {
      const res = await api.auth.login({ username, password });
      localStorage.setItem('token', res.token);
      const user = await api.users.me();
      onLogin(user);
    } catch (e: any) {
      error = e.message;
    } finally {
      loading = false;
    }
  }
</script>

<div class="card">
  <h2>Login</h2>
  <form on:submit|preventDefault={handleSubmit}>
    <input type="text" bind:value={username} placeholder="Username" required />
    <input type="password" bind:value={password} placeholder="Password" required />
    <button type="submit" disabled={loading}>
      {loading ? 'Logging in...' : 'Login'}
    </button>
  </form>
  {#if error}
    <p class="error">{error}</p>
  {/if}
</div>

<style>
  .card { border: 1px solid #ccc; padding: 2rem; border-radius: 8px; max-width: 400px; margin: 0 auto; }
  input { display: block; width: 100%; margin-bottom: 1rem; padding: 0.5rem; }
  button { width: 100%; padding: 0.7rem; background: #ff3e00; color: white; border: none; border-radius: 4px; cursor: pointer; }
  .error { color: red; margin-top: 1rem; }
</style>
