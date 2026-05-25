<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '../api';

  let visits = [];
  let total = 0;
  let loading = true;
  let details = '';
  let search = '';
  let page = 1;
  
  // Track comments for each visit
  let visitComments = {}; // { visitId: [] }
  let newComments = {}; // { visitId: '' }

  async function loadVisits() {
    loading = true;
    try {
      const res = await api.visits.list(`?page=${page}&search=${search}`);
      visits = res.data;
      total = res.total;
      
      // Load comments for each visit
      for (const visit of visits) {
        loadComments(visit.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  async function loadComments(visitId: string) {
    try {
      visitComments[visitId] = await api.comments.listByVisit(visitId);
    } catch (e) {
      console.error('Failed to load comments for visit', visitId, e);
    }
  }

  async function handleRecord() {
    if (!details) return;
    try {
      await api.visits.record({ details });
      details = '';
      loadVisits();
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleAddComment(visitId: string) {
    const content = newComments[visitId];
    if (!content) return;
    try {
      await api.comments.add({ visit_id: visitId, content });
      newComments[visitId] = '';
      loadComments(visitId);
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleDeleteVisit(id: string) {
    if (!confirm('Are you sure you want to delete this visit and all its comments?')) return;
    try {
      await api.visits.delete(id);
      loadVisits();
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleDeleteComment(commentId: string, visitId: string) {
    if (!confirm('Delete comment?')) return;
    try {
      await api.comments.delete(commentId);
      loadComments(visitId);
    } catch (e) {
      alert(e.message);
    }
  }

  onMount(loadVisits);
</script>

<div class="container">
  <h2>My Visits</h2>
  
  <div class="record-form">
    <input type="text" bind:value={details} placeholder="Where did you visit? (e.g., สวัสดีครับ ผมดนัย)" />
    <button on:click={handleRecord}>Record Visit</button>
  </div>

  <div class="search-bar">
    <input type="text" bind:value={search} placeholder="Search visits..." on:input={loadVisits} />
  </div>

  {#if loading}
    <p>Loading visits...</p>
  {:else}
    <div class="visit-list">
      {#each visits as visit}
        <div class="visit-card">
          <div class="visit-header">
            <div class="visit-info">
              <span class="date">{new Date(visit.visited_at).toLocaleString()}</span>
              <h3>{visit.details}</h3>
            </div>
            <button class="btn-delete" on:click={() => handleDeleteVisit(visit.id)}>Delete Visit</button>
          </div>

          <div class="comments-section">
            <h4>Comments</h4>
            {#if visitComments[visit.id]}
              {#each visitComments[visit.id] as comment}
                <div class="comment">
                  <p>{comment.content}</p>
                  <div class="comment-meta">
                    <span>{new Date(comment.created_at).toLocaleString()}</span>
                    <button on:click={() => handleDeleteComment(comment.id, visit.id)}>Delete</button>
                  </div>
                </div>
              {/each}
              {#if visitComments[visit.id].length === 0}
                <p class="no-data">No comments yet.</p>
              {/if}
            {/if}

            <div class="comment-input">
              <input type="text" bind:value={newComments[visit.id]} placeholder="Write a comment... (e.g., ยินดีครับ)" />
              <button on:click={() => handleAddComment(visit.id)}>Post</button>
            </div>
          </div>
        </div>
      {/each}
    </div>

    <div class="pagination">
        <button disabled={page <= 1} on:click={() => { page--; loadVisits(); }}>Prev</button>
        <span>Page {page} of {Math.ceil(total / 10) || 1}</span>
        <button disabled={visits.length < 10} on:click={() => { page++; loadVisits(); }}>Next</button>
    </div>
  {/if}
</div>

<style>
  .container { margin-top: 2rem; text-align: left; max-width: 800px; margin: 0 auto; }
  .record-form, .search-bar { margin-bottom: 1rem; display: flex; gap: 0.5rem; }
  input { flex-grow: 1; padding: 0.5rem; border-radius: 4px; border: 1px solid #ccc; }
  
  .visit-list { display: flex; flex-direction: column; gap: 1.5rem; }
  .visit-card { border: 1px solid #ddd; border-radius: 8px; padding: 1rem; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
  
  .visit-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #eee; padding-bottom: 0.5rem; margin-bottom: 1rem; }
  .visit-info h3 { margin: 0.2rem 0; color: #333; }
  .date { font-size: 0.8rem; color: #666; }

  .comments-section { padding-left: 1rem; border-left: 3px solid #f0f0f0; }
  .comments-section h4 { margin: 0 0 0.5rem 0; font-size: 0.9rem; color: #555; }
  
  .comment { background: #f9f9f9; padding: 0.6rem; border-radius: 4px; margin-bottom: 0.5rem; font-size: 0.9rem; }
  .comment p { margin: 0; }
  .comment-meta { display: flex; justify-content: space-between; font-size: 0.75rem; color: #888; margin-top: 0.3rem; }
  .comment-meta button { background: none; border: none; color: #ff4444; cursor: pointer; padding: 0; }

  .comment-input { display: flex; gap: 0.5rem; margin-top: 0.8rem; }
  .comment-input input { font-size: 0.85rem; padding: 0.4rem; }
  
  .btn-delete { background: #ff4444; color: white; border: none; padding: 0.4rem 0.8rem; border-radius: 4px; cursor: pointer; font-size: 0.8rem; }
  .no-data { font-size: 0.85rem; color: #999; font-style: italic; }
  .pagination { margin-top: 2rem; display: flex; justify-content: center; gap: 1rem; align-items: center; }
  button:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
