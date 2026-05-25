<script lang="ts">
  import { api } from '../api';
  export let onRegister: () => void;

  let username = '';
  let password = '';
  let error = '';
  let loading = false;
  let success = false;

  async function handleSubmit() {
    loading = true;
    error = '';
    try {
      await api.auth.register({ username, password });
      success = true;
      setTimeout(onRegister, 2000);
    } catch (e: any) {
      error = e.message;
    } finally {
      loading = false;
    }
  }
</script>

<div class="card">
  <h2>Register</h2>
  {#if success}
    <p class="success">Registration successful! Redirecting to login...</p>
  {:else}
    <form on:submit|preventDefault={handleSubmit}>
      <input type="text" bind:value={username} placeholder="Username" required />
      <input type="password" bind:value={password} placeholder="Password" required />
      <button type="submit" disabled={loading}>
        {loading ? 'Registering...' : 'Register'}
      </button>
    </form>
  {/if}
  {#if error}
    <p class="error">{error}</p>
  {/if}
</div>

<style>
  .card { border: 1px solid #ccc; padding: 2rem; border-radius: 8px; max-width: 400px; margin: 0 auto; }
  input { display: block; width: 100%; margin-bottom: 1rem; padding: 0.5rem; }
  button { width: 100%; padding: 0.7rem; background: #4caf50; color: white; border: none; border-radius: 4px; cursor: pointer; }
  .error { color: red; margin-top: 1rem; }
  .success { color: green; }
</style>
