import React, { useState, useEffect } from 'react';

const Posts = ({ token }) => {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');

  useEffect(() => {
    fetch('/posts')
      .then(res => res.json())
      .then(data => setPosts(data));
  }, []);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    const response = await fetch('/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ content }),
    });
    const newPost = await response.json();
    setPosts([...posts, newPost]);
    setContent('');
  };

  const handleDeletePost = async (id) => {
    await fetch(`/posts/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    setPosts(posts.filter(post => post.id !== id));
  };

  return (
    <div>
      <h2>Posts</h2>
      <form onSubmit={handleCreatePost}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
        />
        <button type="submit">Post</button>
      </form>
      <ul>
        {posts.map(post => (
          <li key={post.id}>
            {post.content} - <em>by {post.author}</em>
            <button onClick={() => handleDeletePost(post.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Posts;
