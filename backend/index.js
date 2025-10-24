const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const port = 3001;
const saltRounds = 10;
const secretKey = 'your_secret_key'; // In a real app, use an environment variable

const users = [];
let posts = [];
let postId = 1;

app.use(bodyParser.json());

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(403).send('A token is required for authentication');
  }

  try {
    const decoded = jwt.verify(token, secretKey);
    req.user = decoded;
  } catch (err) {
    return res.status(401).send('Invalid Token');
  }
  return next();
};

// Sign up endpoint
app.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!(email && password)) {
      return res.status(400).send('All input is required');
    }
    if (users.find(user => user.email === email)) {
      return res.status(409).send('User Already Exist. Please Login');
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const user = { email: email.toLowerCase(), password: hashedPassword };
    users.push(user);
    res.status(201).send('User created successfully');
  } catch (err) {
    console.log(err);
  }
});

// Login endpoint
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!(email && password)) {
      return res.status(400).send('All input is required');
    }

    const user = users.find(u => u.email === email.toLowerCase());
    if (user && (await bcrypt.compare(password, user.password))) {
      const token = jwt.sign(
        { user_email: user.email },
        secretKey,
        { expiresIn: '2h' }
      );
      return res.status(200).json({ token });
    }
    res.status(400).send('Invalid Credentials');
  } catch (err) {
    console.log(err);
  }
});

// Get all posts (unprotected)
app.get('/posts', (req, res) => {
  res.status(200).json(posts);
});

// Create a new post (protected)
app.post('/posts', verifyToken, (req, res) => {
  const { content } = req.body;
  if (!content) {
    return res.status(400).send('Content is required');
  }
  const newPost = { id: postId++, content, author: req.user.user_email };
  posts.push(newPost);
  res.status(201).json(newPost);
});

// Delete a post (protected)
app.delete('/posts/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const postIndex = posts.findIndex(post => post.id === parseInt(id));

  if (postIndex === -1) {
    return res.status(404).send('Post not found');
  }

  const post = posts[postIndex];
  if (post.author !== req.user.user_email) {
    return res.status(403).send('You are not authorized to delete this post');
  }

  posts.splice(postIndex, 1);
  res.status(204).send();
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
