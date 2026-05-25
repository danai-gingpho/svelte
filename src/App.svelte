<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from './lib/api';
  import Login from './lib/components/Login.svelte';
  import Register from './lib/components/Register.svelte';
  import Visits from './lib/components/Visits.svelte';
  import Comments from './lib/components/Comments.svelte';

  let user = null;
  let loading = true;
  let activeTab = 'login'; // 'login', 'register', 'visits', 'comments'

  onMount(async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        user = await api.users.me();
        activeTab = 'visits';
      } catch (e) {
        localStorage.removeItem('token');
      }
    }
    loading = false;
  });

  function handleLogin(userData: any) {
    user = userData;
    activeTab = 'visits';
  }

  function handleLogout() {
    localStorage.removeItem('token');
    user = null;
    activeTab = 'login';
  }
</script>

<nav>
  <div class="brand">Rust + Svelte App</div>
  <div class="menu">
    {#if user}
      <button class:active={activeTab === 'visits'} on:click={() => activeTab = 'visits'}>Visits</button>
      <button class:active={activeTab === 'comments'} on:click={() => activeTab = 'comments'}>Comments</button>
      <span class="user">Hello, {user.username}</span>
      <button on:click={handleLogout}>Logout</button>
    {:else}
      <button class:active={activeTab === 'login'} on:click={() => activeTab = 'login'}>Login</button>
      <button class:active={activeTab === 'register'} on:click={() => activeTab = 'register'}>Register</button>
    {/if}
  </div>
</nav>

<main>
  {#if loading}
    <p>Loading application...</p>
  {:else if activeTab === 'login'}
    <Login onLogin={handleLogin} />
  {:else if activeTab === 'register'}
    <Register onRegister={() => activeTab = 'login'} />
  {:else if activeTab === 'visits'}
    <Visits />
  {:else if activeTab === 'comments'}
    <Comments />
  {/if}
</main>

<style>
  :global(body) { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  nav { display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem; background: #333; color: white; }
  .menu { display: flex; gap: 1rem; align-items: center; }
  nav button { background: transparent; border: 1px solid white; color: white; padding: 0.4rem 0.8rem; border-radius: 4px; cursor: pointer; }
  nav button.active { background: white; color: #333; }
  .user { font-size: 0.9rem; opacity: 0.8; }
  main { padding: 2rem; max-width: 800px; margin: 0 auto; text-align: center; }
</style>
