<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '../api';

  let comments = [];
  let content = '';
  let loading = true;

  async function loadComments() {
    loading = true;
    try {
      comments = await api.comments.list();
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  async function handleAdd() {
    if (!content) return;
    try {
      await api.comments.add({ content });
      content = '';
      loadComments();
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete comment?')) return;
    try {
      await api.comments.delete(id);
      loadComments();
    } catch (e) {
      alert(e.message);
    }
  }

  onMount(loadComments);
</script>

<div class="container">
  <h2>My Comments</h2>
  
  <div class="comment-form">
    <textarea bind:value={content} placeholder="Write a comment..."></textarea>
    <button on:click={handleAdd}>Post Comment</button>
  </div>

  {#if loading}
    <p>Loading comments...</p>
  {:else}
    <div class="comment-list">
      {#each comments as comment}
        <div class="comment-item">
          <p>{comment.content}</p>
          <div class="meta">
            <span>{new Date(comment.created_at).toLocaleString()}</span>
            <button class="btn-delete" on:click={() => handleDelete(comment.id)}>Delete</button>
          </div>
        </div>
      {/each}
      {#if comments.length === 0}
        <p>No comments yet.</p>
      {/if}
    </div>
  {/if}
</div>

<style>
  .container { margin-top: 2rem; text-align: left; }
  .comment-form { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 2rem; }
  textarea { height: 80px; padding: 0.5rem; border-radius: 4px; border: 1px solid #ccc; }
  .comment-item { border: 1px solid #eee; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; background: #fafafa; }
  .meta { font-size: 0.8rem; color: #666; display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem; }
  .btn-delete { background: none; border: none; color: #ff4444; cursor: pointer; font-size: 0.8rem; }
  button { padding: 0.5rem; cursor: pointer; }
</style>
